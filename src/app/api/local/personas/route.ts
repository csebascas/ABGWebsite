import { getServerSession } from 'next-auth';
import { authOptions, isDevAuthEnabled } from '@/lib/auth';
import { localPersonas, localPersonaEmail } from '@/lib/local-personas';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const host = new URL(request.url).hostname;
  if (!isDevAuthEnabled || !['localhost', '127.0.0.1', '[::1]'].includes(host)) {
    return new Response(null, { status: 404 });
  }
  const session = await getServerSession(authOptions);
  return Response.json({
    personas: localPersonas,
    currentName: session?.user?.name || session?.user?.email || '',
    currentKey: session?.user?.isLocalPersona ? localPersonas.find(p => localPersonaEmail(p.key) === session.user.email)?.key : undefined,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
