const { createHash } = require('node:crypto');
const { MongoClient, ObjectId } = require('mongodb');

// Run with node --env-file=.env.local scripts/seed-redesign-recruiting.cjs.
function fixtureId(key) {
  return new ObjectId(createHash('sha256').update(key).digest('hex').slice(0, 24));
}

async function main() {
  const uri = new URL(process.env.DATABASE_URL || process.env.MONGODB_URI);
  if (uri.protocol !== 'mongodb:' || !['127.0.0.1', 'localhost', '[::1]'].includes(uri.hostname) || uri.pathname !== '/aibg_redesign') {
    throw new Error('This seed requires the local aibg_redesign database.');
  }

  const client = new MongoClient(uri.href);
  try {
    const db = client.db();
    const cycles = db.collection('recruitment_cycles');
    let cycle = await cycles.findOne({ isActive: true });
    if (!cycle) {
      // The existing local site preview starts before its recruitment portal opens.
      cycle = await cycles.findOneAndUpdate(
        { previewKey: 'cycle', isActive: false },
        { $set: { isActive: true } },
        { returnDocument: 'after' },
      );
    }
    if (!cycle) throw new Error('Set up an active local recruitment cycle first.');
    const cycleId = cycle._id.toHexString();
    const now = new Date();
    const openTime = new Date(cycle.portalOpenAt).getTime();
    const baseTime = Math.max(now.getTime(), Number.isFinite(openTime) ? openTime : 0);
    const track = cycle.settings?.tracks?.[0] || 'business';

    for (const [offset, kind] of ['coffee_chat', 'interview_round1'].entries()) {
      const slotId = fixtureId('aibg-preview-slot:' + cycleId + ':' + kind);
      const start = new Date(baseTime);
      start.setUTCDate(start.getUTCDate() + offset + 2);
      start.setUTCHours(20, 0, 0, 0);
      const times = { startTime: start.toISOString(), endTime: new Date(start.getTime() + 30 * 60_000).toISOString() };
      const slots = db.collection('recruitment_slots');
      await slots.updateOne(
        { _id: slotId, localPreview: true },
        { $setOnInsert: {
          cycleId, kind, ...times, durationMinutes: 30,
          hostName: 'Local VP of Recruitment', hostEmail: 'aibg-preview-vp-recruitment@example.invalid',
          location: 'Local preview room', maxBookings: 1, bookedCount: 0,
          ...(kind === 'interview_round1' ? { forTrack: track } : {}),
          createdAt: now.toISOString(), updatedAt: now.toISOString(),
        } },
        { upsert: true },
      );
      // Refresh an expired, unoccupied preview slot without moving a live booking.
      await slots.updateOne(
        { _id: slotId, localPreview: true, bookedCount: 0, startTime: { $lte: now.toISOString() } },
        { $set: { ...times, updatedAt: now.toISOString() } },
      );
    }

    const userId = fixtureId('aibg-local-persona:INVITED_APPLICANT').toHexString();
    await db.collection('recruitment_applications').updateOne(
      { cycleId, userId },
      { $setOnInsert: {
        _id: fixtureId('aibg-preview-application:' + cycleId + ':' + userId),
        localPreview: true, userEmail: 'aibg-preview-invited-applicant@example.invalid',
        userName: 'Local Invited applicant', track, stage: 'interview_round1',
        answers: {}, files: {}, submittedAt: now.toISOString(), createdAt: now.toISOString(), updatedAt: now.toISOString(),
      } },
      { upsert: true },
    );
    console.log('Local recruitment slots and invited applicant are ready for ' + cycle.name + '.');
  } finally {
    await client.close();
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
