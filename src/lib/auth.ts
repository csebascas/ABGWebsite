import { NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import { signInLocalPersona } from './local-persona-fixtures';
import { isAdminEmail } from './admin';
import { getDb } from './mongodb';
import { localPersonas } from './local-personas';

function loopbackUrl(value: string | undefined, protocols: string[]) {
  try {
    const url = new URL(value || '');
    return protocols.includes(url.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  } catch {
    return false;
  }
}

export const isDevAuthEnabled =
  process.env.NODE_ENV === 'development' &&
  process.env.AIBG_LOCAL_PERSONAS === '1' &&
  loopbackUrl(process.env.NEXTAUTH_URL, ['http:', 'https:']) &&
  loopbackUrl(process.env.MONGODB_URI || process.env.DATABASE_URL, ['mongodb:']);

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          // These parameters help prevent the disallowed_useragent error
          include_granted_scopes: "true",
          scope: "openid email profile",
        }
      },
      // Additional configuration to handle user agent issues
      httpOptions: {
        timeout: 10000,
      }
    }),
    ...(isDevAuthEnabled
      ? [
          CredentialsProvider({
            id: 'dev-login',
            name: 'Dev Fast Login',
            credentials: {
              role: { label: 'Role', type: 'text' },
            },
            async authorize(credentials, request) {
              const host = request.headers?.host;
              const forwarded = request.headers?.['x-forwarded-host'];
              const origin = request.headers?.origin;
              const hostPattern = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i;
              if (!isDevAuthEnabled || typeof host !== 'string' || !hostPattern.test(host) ||
                  (forwarded && (typeof forwarded !== 'string' || !hostPattern.test(forwarded))) ||
                  (origin && !loopbackUrl(origin, ['http:', 'https:']))) return null;

              const persona = localPersonas.find(item => item.key === credentials?.role);
              if (!persona) return null;
              return signInLocalPersona(persona);
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // Dev Fast-Login bypass for local committee development
      if (account?.provider === 'dev-login') {
        if (!isDevAuthEnabled) {
          console.error('[SECURITY ALERT] dev-login attempted outside development mode');
          return false;
        }
        console.log('DEV FAST-LOGIN SUCCESS:', {
          roles: (user as any)?.roles,
          email: user?.email,
          timestamp: new Date().toISOString(),
        });
        return true;
      }

      // Only allow UofM email addresses
      if (user.email && user.email.endsWith('@umich.edu')) {
        try {
          console.log('GOOGLE SIGN-IN ATTEMPT:', {
            email: user.email,
            name: user.name,
            provider: account?.provider,
            timestamp: new Date().toISOString()
          });

          const db = await getDb();
          const usersCollection = db.collection('users');
          
          // Check if user exists
          let dbUser = await usersCollection.findOne({
            email: user.email
          });

          // If user doesn't exist, create them with default role (can be updated later via admin panel)
          if (!dbUser) {
            const newUser = {
              email: user.email,
              name: user.name || '',
              image: user.image || null,
              googleId: account?.providerAccountId, // Store Google sub ID for lookup
              roles: isAdminEmail(user.email) ? ['ADMIN'] : ['USER'],
              profile: {
                major: null,
                school: null,
                graduationYear: null,
                phone: null
              },
              createdAt: new Date(),
              updatedAt: new Date()
            };

            const result = await usersCollection.insertOne(newUser);
            console.log('NEW USER CREATED:', {
              email: user.email,
              name: user.name,
              roles: newUser.roles,
              userId: result.insertedId,
              timestamp: new Date().toISOString()
            });

            // Create audit log for new user creation
            try {
              const auditCollection = db.collection('AuditLog');
              await auditCollection.insertOne({
                userId: result.insertedId.toString(),
                userEmail: user.email,
                action: 'user.created',
                targetType: 'User',
                targetId: result.insertedId.toString(),
                meta: {
                  name: user.name,
                  email: user.email,
                  roles: newUser.roles,
                  createdVia: 'Google Sign-in',
                  isAdmin: isAdminEmail(user.email)
                },
                ip: 'google-oauth',
                userAgent: 'Google OAuth Provider',
                timestamp: new Date()
              });
            } catch (auditError) {
              console.error('Failed to create audit log for new user:', auditError);
              // Don't fail the sign-in if audit logging fails
            }
          } else {
            // Update user info if it has changed
            const updates: any = {};
            let hasUpdates = false;

            if (user.name && user.name !== dbUser.name) {
              updates.name = user.name;
              hasUpdates = true;
            }
            
            if (user.image && user.image !== dbUser.image) {
              updates.image = user.image;
              hasUpdates = true;
            }
            
            // Store Google sub ID if not already stored
            if (account?.providerAccountId && !dbUser.googleId) {
              updates.googleId = account.providerAccountId;
              hasUpdates = true;
              console.log('ADDING GOOGLE ID TO USER:', {
                email: user.email,
                googleId: account.providerAccountId
              });
            }

            // Migrate existing users from role to roles array
            if (dbUser.role && !dbUser.roles) {
              updates.roles = [dbUser.role];
              hasUpdates = true;
              console.log('MIGRATING USER ROLE:', {
                email: user.email,
                oldRole: dbUser.role,
                newRoles: updates.roles
              });
            }

            if (hasUpdates) {
              updates.updatedAt = new Date();
              
              await usersCollection.updateOne(
                { email: user.email },
                {
                  $set: updates,
                  ...(dbUser.role && !dbUser.roles && { $unset: { role: "" } })
                }
              );

              console.log('USER UPDATED ON SIGN-IN:', {
                email: user.email,
                updates: Object.keys(updates),
                timestamp: new Date().toISOString()
              });
            }

            // Refetch user after updates to get current state
            dbUser = await usersCollection.findOne({ email: user.email });
          }

          // Auto-create TeamMember for PROJECT_TEAM_MEMBER users without one
          const userRoles = dbUser?.roles || [];
          if (userRoles.includes('PROJECT_TEAM_MEMBER') && !dbUser?.teamMemberId) {
            try {
              const teamMemberCollection = db.collection('TeamMember');
              
              // Check if a TeamMember with this email already exists
              let teamMember = await teamMemberCollection.findOne({ email: user.email });
              
              if (!teamMember) {
                // Create new TeamMember record
                const newTeamMember = {
                  name: user.name || user.email?.split('@')[0] || 'Team Member',
                  email: user.email,
                  role: 'Project Team Member',
                  year: new Date().getFullYear().toString(),
                  major: null,
                  bio: null,
                  linkedIn: null,
                  github: null,
                  imageUrl: user.image || null,
                  featured: false,
                  active: true,
                  memberType: 'analyst',
                  project: null,
                  sortOrder: 100,
                  joinDate: new Date(),
                  createdAt: new Date(),
                  updatedAt: new Date()
                };
                
                const teamMemberResult = await teamMemberCollection.insertOne(newTeamMember);
                teamMember = { ...newTeamMember, _id: teamMemberResult.insertedId };
                
                console.log('AUTO-CREATED TEAM MEMBER:', {
                  email: user.email,
                  teamMemberId: teamMemberResult.insertedId,
                  timestamp: new Date().toISOString()
                });
              }
              
              // Link user to TeamMember
              await usersCollection.updateOne(
                { email: user.email },
                { 
                  $set: { 
                    teamMemberId: teamMember._id.toString(),
                    updatedAt: new Date()
                  }
                }
              );
              
              console.log('AUTO-LINKED USER TO TEAM MEMBER:', {
                email: user.email,
                teamMemberId: teamMember._id.toString(),
                timestamp: new Date().toISOString()
              });
            } catch (teamMemberError) {
              console.error('Failed to auto-create/link TeamMember:', teamMemberError);
              // Don't fail sign-in if TeamMember creation fails
            }
          }

          console.log('GOOGLE SIGN-IN SUCCESS:', {
            email: user.email,
            timestamp: new Date().toISOString()
          });
          return true;
        } catch (error) {
          console.error('GOOGLE SIGN-IN ERROR:', {
            email: user.email,
            error: error instanceof Error ? error.message : String(error),
            stack: error instanceof Error ? error.stack : undefined,
            timestamp: new Date().toISOString()
          });
          return false;
        } finally {
          // Connection cleanup handled by centralized mongodb.ts
        }
      } else {
        console.log('GOOGLE SIGN-IN REJECTED - Invalid email domain:', {
          email: user.email,
          required: '@umich.edu',
          timestamp: new Date().toISOString()
        });
      }
      return false;
    },
    async session({ session, token }) {
      if (session?.user && token) {
        // Add user ID and roles to session from token
        session.user.id = token.sub || (token.id as string) || '';
        session.user.roles = token.roles || ['USER'];
        if (token.isDevUser && isDevAuthEnabled) {
          session.user.isLocalPersona = true;
          session.user.name = token.name || session.user.name;
          session.user.email = token.email || session.user.email;
        }
        // Add access token for Google API calls
        session.accessToken = token.accessToken as string;
      }
      return session;
    },
    async jwt({ token, user, account }) {
      if (user && account) {
        // Store the access token for Google API calls
        token.accessToken = account.access_token;
      }

      // Preserve Dev Fast-Login state without database override
      if (account?.provider === 'dev-login' || token.isDevUser) {
        if (!isDevAuthEnabled) {
          throw new Error('Local test session is disabled');
        }
        if (user) {
          token.roles = user.roles;
          token.isDevUser = true;
          token.name = user.name || 'Dev User';
          token.email = user.email || 'dev@umich.edu';
        }
        return token;
      }
      
      // Always fetch the latest roles from database (both for new logins and existing tokens)
      if (token.email) {
        try {
          const db = await getDb();
          const usersCollection = db.collection('users');
          const dbUser = await usersCollection.findOne({ email: token.email });
          
          if (dbUser && dbUser.roles) {
            // Use roles from database (highest priority)
            token.roles = dbUser.roles;
          } else if (dbUser && dbUser.role) {
            // Fallback to single role field for legacy users
            token.roles = [dbUser.role];
          } else if (user && account && token.email && isAdminEmail(token.email)) {
            // Fallback to environment variable check only for new users not in database
            token.roles = ['ADMIN'];
          } else {
            // Default role for new users
            token.roles = ['USER'];
          }
        } catch (error) {
          console.error('Error fetching user roles:', error);
          // Fallback logic if database is unavailable
          if (user && account && token.email && isAdminEmail(token.email)) {
            token.roles = ['ADMIN'];
          } else {
            token.roles = token.roles || ['USER'];
          }
        } finally {
          // Connection cleanup handled by centralized mongodb.ts
        }
      }
      
      return token;
    },
    async redirect({ url, baseUrl }) {
      try {
        const target = new URL(url, baseUrl);
        if (target.origin === new URL(baseUrl).origin) return target.href;
      } catch {
        // Redirect malformed callback URLs to the site home.
      }
      return baseUrl;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
};
