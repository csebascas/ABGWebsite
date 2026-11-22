const { MongoClient } = require('mongodb');
const { randomUUID } = require('node:crypto');

// Run from the redesign worktree with node --env-file=.env.local scripts/seed-redesign-volunteer-form.cjs.
async function main() {
  const uri = new URL(process.env.MONGODB_URI || process.env.DATABASE_URL);
  if (!['localhost', '127.0.0.1', '[::1]'].includes(uri.hostname) || uri.pathname !== '/aibg_redesign') {
    throw new Error('The volunteer preview requires the local aibg_redesign database.');
  }
  const client = new MongoClient(uri.href);
  try {
    const sections = [
      { title: 'About you', questions: [{ title: 'Class year', type: 'SELECT', options: ['2027', '2028', '2029', '2030', 'Grad student'], required: true }] },
      { title: 'When you can help', questions: [{ title: 'Pick every shift you can do', type: 'CHECKBOX', required: true,
        options: ['Setup · 1:30–2:30 PM', 'Check-in desk · 2:00–3:00 PM', 'Q&A microphones · 2:30–4:30 PM', 'Teardown · 4:30–5:15 PM'] }] },
      { title: 'A bit more', questions: [
        { title: 'Have you volunteered at an AIBG event before?', type: 'RADIO', required: true, options: ['Yes', 'No, first time'] },
        { title: 'Anything we should know?', type: 'TEXTAREA', required: false, maxLength: 300 }] },
      { title: 'Badge photo', questions: [{ title: 'A photo for your volunteer badge', type: 'FILE', fileKind: 'photo', required: false }] },
    ].map((section, i) => {
      const id = 'volunteer-part-' + (i + 1);
      return { ...section, id, order: i, questions: section.questions.map((q, j) => ({
        ...q, id: id + '-' + (j + 1), sectionId: id, order: j,
      })) };
    });
    const slug = 'endpoint-volunteers';
    const time = Date.now();
    const result = await client.db().collection('Form').updateOne({ slug }, { $setOnInsert: {
      id: randomUUID(), slug, title: 'Volunteer for Endpoint Presentations',
      description: 'Help run the day: setup, the check-in desk, the Q&A microphones or teardown.',
      sections, questions: sections.flatMap(s => s.questions), createdAt: time, updatedAt: time,
      category: 'Events', isActive: true, requireAuth: true, allowMultiple: false, published: true,
      backgroundColor: '#00274c', textColor: '#ffffff', notifyOnSubmission: false, sendReceiptToSubmitter: false,
      deadline: new Date('2026-12-02T04:59:59Z'), localPreview: true,
    } }, { upsert: true });
    await client.db().collection('Form').updateOne(
      { slug, localPreview: true },
      { $set: { 'sections.$[].questions.$[photo].fileKind': 'photo', 'questions.$[photo].fileKind': 'photo' } },
      { arrayFilters: [{ 'photo.id': 'volunteer-part-4-1', 'photo.type': 'FILE', 'photo.fileKind': { $exists: false } }] }
    );
    console.log(result.upsertedCount ? 'Created the local volunteer form.' : 'The volunteer form already exists.');
  } finally {
    await client.close();
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
