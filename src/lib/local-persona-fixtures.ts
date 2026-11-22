import { createHash } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { getDb } from './mongodb';
import { localPersonaEmail, type localPersonas } from './local-personas';

function fixtureId(key: string) {
  return new ObjectId(createHash('sha256').update('aibg-local-persona:' + key).digest('hex').slice(0, 24));
}

export async function signInLocalPersona(persona: typeof localPersonas[number]) {
  const db = await getDb();
  const id = fixtureId(persona.key);
  const name = 'Local ' + persona.label;
  const email = localPersonaEmail(persona.key);
  const roles = [persona.role];
  const now = new Date();
  const profileLink: { teamMemberId?: string } = {};

  if (persona.key === 'PROJECT_TEAM_MEMBER') {
    const memberId = fixtureId('private-team-member');
    const projectId = 'local-preview-project';
    profileLink.teamMemberId = memberId.toHexString();
    await db.collection('TeamMember').updateOne(
      { _id: memberId, localPersona: persona.key },
      { $setOnInsert: { email, name, role: 'Project team member', active: false, featured: false, memberType: 'analyst', createdAt: now } },
      { upsert: true },
    );
    await db.collection('Project').updateOne(
      { _id: fixtureId('private-project'), localPersona: persona.key },
      { $setOnInsert: { id: projectId, title: 'Local preview project', description: 'A private workspace for the local project team member.', published: false, status: 'IN_PROGRESS', startDate: now, createdAt: now } },
      { upsert: true },
    );
    await db.collection('ProjectTeamMember').updateOne(
      { _id: fixtureId('private-project-membership'), localPersona: persona.key },
      { $setOnInsert: { projectId, memberId: memberId.toHexString(), name, role: 'Project team member' } },
      { upsert: true },
    );
  }

  await db.collection('users').updateOne(
    { _id: id, localPersona: persona.key },
    { $setOnInsert: { createdAt: now, profile: {} }, $set: { name, email, roles, ...profileLink, updatedAt: now } },
    { upsert: true },
  );
  return { id: id.toHexString(), name, email, roles };
}
