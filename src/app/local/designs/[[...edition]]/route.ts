import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: Promise<{ edition?: string[] }> }) {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(request.nextUrl.hostname);
  if (process.env.NODE_ENV !== 'development' || !local) return new Response(null, { status: 404 });
  const { edition = [] } = await params;
  const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' };
  if (!edition.length) {
    return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AIBG design references</title><main><h1>AIBG design references</h1><p>These interactive boards use sample data.</p><ul><li><a href="/local/designs/export-1">1.html · Sign-in, onboarding, profile and access (9 boards)</a></li><li><a href="/local/designs/export-2">2.html · Member and admin workspaces (5 boards)</a></li><li><a href="/local/designs/export-3">3.html · Public pages and workflows (15 boards)</a></li></ul><h2>Earlier exports</h2><ul><li><a href="/local/designs/16-17">Rounds 16–17 · Member, team and admin</a></li><li><a href="/local/designs/18">Round 18 · Public pages and member workflows</a></li></ul></main></html>', { headers });
  }
  if (edition.length !== 1 || !['16-17', '18', 'export-1', 'export-2', 'export-3'].includes(edition[0])) return new Response(null, { status: 404 });
  const file = path.join(process.cwd(), 'design-references', 'round-' + edition[0] + '.html');
  return new Response(await readFile(file, 'utf8'), { headers });
}
