'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { ReferenceScreen, PageShapes } from '@/components/public-site/ReferenceScreen';
import { canAccessMemberDashboard, getRoleDisplayName } from '@/lib/roles';
import './profile.css';

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  const [formData, setFormData] = useState({
    // User profile fields
    major: '',
    school: '',
    graduationYear: '',
    phone: '',
    // Team member fields (if linked)
    bio: '',
    linkedIn: '',
    github: '',
    imageUrl: '',
    projects: [] as string[],
  });

  // Check authentication
  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      redirect('/auth/signin');
      return;
    }
  }, [session, status]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        setProfile(data);

        // Populate form with existing data
        setFormData({
          major: data.user?.profile?.major || '',
          school: data.user?.profile?.school || '',
          graduationYear: data.user?.profile?.graduationYear || '',
          phone: data.user?.profile?.phone || '',
          bio: data.teamMember?.bio || '',
          linkedIn: data.teamMember?.linkedIn || '',
          github: data.teamMember?.github || '',
          imageUrl: data.teamMember?.imageUrl || '',
          projects: data.teamMember?.projects || [],
        });
      } else {
        toast.error('Failed to load profile');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  // Load profile data
  useEffect(() => {
    if (session?.user) {
      loadProfile();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.email]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updateData: any = {
        userProfile: {
          major: formData.major,
          school: formData.school,
          graduationYear: formData.graduationYear,
          phone: formData.phone,
        },
      };

      // Include team member updates if linked
      if (profile?.teamMember) {
        updateData.teamMember = {
          bio: formData.bio,
          linkedIn: formData.linkedIn,
          github: formData.github,
          imageUrl: formData.imageUrl,
          projects: formData.projects,
        };
      }

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (res.ok) {
        const updatedProfile = await res.json();
        setProfile((previous: typeof profile) => ({ ...previous, ...updatedProfile }));
        setEditing(false);
        toast.success('Profile updated successfully!');
      } else {
        toast.error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset form to current profile data
    setFormData({
      major: profile?.user?.profile?.major || '',
      school: profile?.user?.profile?.school || '',
      graduationYear: profile?.user?.profile?.graduationYear || '',
      phone: profile?.user?.profile?.phone || '',
      bio: profile?.teamMember?.bio || '',
      linkedIn: profile?.teamMember?.linkedIn || '',
      github: profile?.teamMember?.github || '',
      imageUrl: profile?.teamMember?.imageUrl || '',
      projects: profile?.teamMember?.projects || [],
    });
    setEditing(false);
  };

  const handleProjectToggle = (projectTitle: string) => {
    setFormData((prev) => {
      const current = prev.projects || [];
      if (current.includes(projectTitle)) {
        // Remove project
        return { ...prev, projects: current.filter((p) => p !== projectTitle) };
      } else {
        // Add project
        return { ...prev, projects: [...current, projectTitle] };
      }
    });
  };

  if (status === 'loading' || loading)
    return (
      <ReferenceScreen>
        <section className="ph1">
          <div className="w" role="status">
            Loading your profile…
          </div>
        </section>
      </ReferenceScreen>
    );
  if (!profile)
    return (
      <ReferenceScreen>
        <section className="ph1">
          <div className="w">
            <h1 className="hd h1">Your profile</h1>
            <p>We couldn’t load your profile.</p>
            <button className="bs" onClick={loadProfile}>
              Try again
            </button>
          </div>
        </section>
      </ReferenceScreen>
    );

  const roles = profile.user?.roles || session?.user?.roles || [];
  const team = profile.teamMember;
  const name = team?.name || session?.user?.name || session?.user?.email || 'Account';
  const role = team?.role || roles.map(getRoleDisplayName).join(' · ');
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word: string) => word[0])
    .join('')
    .toUpperCase();
  const photo = formData.imageUrl || session?.user?.image;
  const update = (key: Exclude<keyof typeof formData, 'projects'>, value: string) =>
    setFormData((previous) => ({ ...previous, [key]: value }));
  const fields = [
    ['major', 'Major'],
    ['school', 'School'],
    ['graduationYear', 'Graduation year'],
    ['phone', 'Phone'],
  ] as const;
  const socials = [
    ['linkedIn', 'LinkedIn'],
    ['github', 'GitHub'],
  ] as const;
  const saveActions = editing ? (
    <>
      <button disabled={saving} type="button" className="bn" onClick={handleSave}>
        {saving ? 'Saving…' : 'Save changes'}
      </button>
      <button type="button" className="bs sm" disabled={saving} onClick={handleCancel}>
        Cancel
      </button>
    </>
  ) : (
    <button type="button" className="bn" onClick={() => setEditing(true)}>
      Edit profile
    </button>
  );

  return (
    <ReferenceScreen>
      <section className="ph1 pfh" aria-label="Your profile">
        <PageShapes />
        <div className="w">
          <div className="row">
            <div>
              <p className="lbl">Profile</p>
              <h1 className="hd">Your profile</h1>
            </div>
            <div className="profile-actions">{saveActions}</div>
          </div>
        </div>
      </section>
      <div className="pf">
        <div className="w pfg">
          <div className="pf-f">
            <section className="pf-sec">
              <h2 className="hd">Photo</h2>
              <div className="crop">
                <div className="crop-v">
                  <span className="crop-e" aria-hidden="true">
                    {initials}
                  </span>
                  {photo && (
                    <img
                      src={photo}
                      alt="Profile"
                      onError={(e) => (e.currentTarget.hidden = true)}
                      key={photo}
                    />
                  )}
                </div>
                <div className="crop-c">
                  {team && editing ? (
                    <label className="fld">
                      Profile image URL
                      <input
                        className="fi"
                        type="url"
                        placeholder="https://"
                        value={formData.imageUrl}
                        onChange={(e) => update('imageUrl', e.target.value)}
                      />
                    </label>
                  ) : (
                    <>
                      <strong>{name}</strong>
                      <p className="fh">{session?.user?.email}</p>
                      {team && formData.imageUrl && /^https?:\/\//i.test(formData.imageUrl) && (
                        <a className="tl" href={formData.imageUrl} target="_blank" rel="noreferrer">
                          View image
                        </a>
                      )}
                    </>
                  )}
                </div>
              </div>
            </section>
            <section className="pf-sec">
              <h2 className="hd">About you</h2>
              <div className="profile-fields">
                <div className="fld">
                  <span className="fl">Name</span>
                  <p className="field-value">{name}</p>
                </div>
                {fields.map(([key, label]) => (
                  <label className="fld" key={key}>
                    <span className="fl">{label}</span>
                    {editing ? (
                      <input
                        className="fi"
                        type={key === 'phone' ? 'tel' : 'text'}
                        value={formData[key]}
                        onChange={(e) => update(key, e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{formData[key] || 'Not set'}</span>
                    )}
                  </label>
                ))}
                {team &&
                  socials.map(([key, label]) => (
                    <label className="fld" key={key}>
                      <span className="fl">{label}</span>
                      {editing ? (
                        <input
                          className="fi"
                          type="url"
                          value={formData[key]}
                          onChange={(e) => update(key, e.target.value)}
                        />
                      ) : (
                        <span className="field-value">
                          {/^https?:\/\//i.test(formData[key]) ? (
                            <a className="tl" target="_blank" rel="noreferrer" href={formData[key]}>
                              View profile
                            </a>
                          ) : (
                            formData[key] || 'Not set'
                          )}
                        </span>
                      )}
                    </label>
                  ))}
                {team && (
                  <label className="fld fw">
                    <span className="fl">Bio</span>
                    {editing ? (
                      <textarea
                        className="fi fta"
                        rows={4}
                        value={formData.bio}
                        onChange={(e) => update('bio', e.target.value)}
                      />
                    ) : (
                      <span className="field-value">{formData.bio || 'Not set'}</span>
                    )}
                  </label>
                )}
              </div>
            </section>
            {team && (
              <section className="pf-sec">
                <h2 className="hd">Projects</h2>
                {editing &&
                roles.includes('PROJECT_TEAM_MEMBER') &&
                profile.availableProjects?.length > 0 ? (
                  <div className="tags" role="group" aria-label="Your projects">
                    {profile.availableProjects.map((project: { id: string; title: string }) => (
                      <button
                        key={project.id}
                        className="tag"
                        type="button"
                        aria-pressed={formData.projects.includes(project.title)}
                        onClick={() => handleProjectToggle(project.title)}
                      >
                        {project.title}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>
                    {formData.projects.length ? formData.projects.join(', ') : 'No projects selected.'}
                  </p>
                )}
                <Link className="tl" href="/profile/projects">
                  My projects
                </Link>
              </section>
            )}
            <section className="pf-sec">
              <h2 className="hd">Team profile</h2>
              {team ? (
                <>
                  <p>
                    {team.name} · {team.role}
                  </p>
                  <p className="fh">Linked to your team member profile.</p>
                </>
              ) : (
                <p>
                  Your account is not yet linked to a team member profile. Contact an administrator to
                  link your account if you are a member of the team.
                </p>
              )}
              {canAccessMemberDashboard(roles) && (
                <Link className="tl" href="/member">
                  Member dashboard →
                </Link>
              )}
            </section>
            {editing && <div className="profile-actions">{saveActions}</div>}
          </div>
          <aside className="pf-p" aria-label="Profile preview">
            <p className="k">Profile preview</p>
            <figure className="pc">
              <div className="pc-ph">
                <span className="pc-ini" aria-hidden="true">
                  {initials}
                </span>
                {photo && (
                  <img key={photo} src={photo} alt="" onError={(e) => (e.currentTarget.hidden = true)} />
                )}
                {/^https?:\/\//i.test(formData.linkedIn) && (
                  <a
                    href={formData.linkedIn}
                    target="_blank"
                    rel="noreferrer"
                    className="lin"
                    aria-label={'LinkedIn profile for ' + name}
                  >
                    in
                  </a>
                )}
              </div>
              <figcaption>
                <p className="cname">{name}</p>
                <p className="crole">{role}</p>
              </figcaption>
            </figure>
            <div className="pc-more">
              {formData.bio && <p>{formData.bio}</p>}
              <p>
                {[formData.school, formData.major, formData.graduationYear].filter(Boolean).join(' · ')}
              </p>
              <div className="pc-tags">
                {formData.projects.map((project) => (
                  <span key={project}>{project}</span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </ReferenceScreen>
  );
}
