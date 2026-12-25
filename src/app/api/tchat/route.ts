import { NextRequest, NextResponse } from 'next/server';

// Relais même-origine vers le tchat du CRM (évite tout CORS), comme pour /api/contact.
export const dynamic = 'force-dynamic';

const CRM = process.env.NEXT_PUBLIC_CRM_URL || 'https://crm.idkom.fr';
const ROBOT = /bot|crawl|spider|slurp|headless|phantom|puppeteer|playwright|python|curl|wget|lighthouse|pagespeed|gtmetrix|monitor|uptime|preview/i;

export async function POST(req: NextRequest) {
  const ua = req.headers.get('user-agent') || '';
  if (!ua || ROBOT.test(ua)) return NextResponse.json({ ok: false }, { status: 403 });
  const body = await req.text();
  if (body.length > 10_000) return NextResponse.json({ ok: false }, { status: 413 });
  try {
    const r = await fetch(`${CRM}/api/tchat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      cache: 'no-store',
    });
    return new NextResponse(await r.text(), {
      status: r.status,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Le tchat a un souci. Réessayez dans un instant.' }, { status: 502 });
  }
}
