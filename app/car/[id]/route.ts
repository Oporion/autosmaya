import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { getStock } from '@/lib/stock.ts';

/** Alte Fahrzeugadressen /car/<uuid> → neue Adresse. Gelöschte Fahrzeuge: 410 statt Umleitung auf die Startseite. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const { ok, vehicles } = await getStock();
  if (!ok) redirect('/fahrzeuge');
  const v = vehicles.find((x) => x.id === id);
  if (v) return NextResponse.redirect(new URL(v.path, req.url), 301);
  return new Response('<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nicht mehr im Bestand</title><body style="font-family:sans-serif;padding:10vh 6vw"><h1>Dieses Fahrzeug ist nicht mehr im Bestand.</h1><p><a href="/fahrzeuge">Aktuelle Fahrzeuge ansehen</a></p>', { status: 410, headers: { 'content-type': 'text/html; charset=utf-8' } });
}
