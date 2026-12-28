// Erzeugt die drei Gestaltungsrichtungen als HTML: node docs/konzepte/konzepte.mjs <bildordner|-> <zielordner>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [, , imgDir = '-', out = '.'] = process.argv; mkdirSync(out, { recursive: true });
const root = new URL('../../', import.meta.url).pathname;
const font = readFileSync(`${root}app/fonts/archivo.woff2`).toString('base64');
const logo = (f) => readFileSync(`${root}public/marke/${f}.svg`, 'utf8').replace(/<metadata>[\s\S]*?<\/metadata>/, '').replaceAll('url(#', `url(#${f}`).replaceAll('id="', `id="${f}`);
const img = (n) => (imgDir === '-' ? `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#8a9099"/></svg>')}` : `file://${imgDir}/${n}.jpg`);
const cars = [[2, 'Mercedes-Benz SLK 200', '21.900 €', '2016', '78.400 km', 'Benzin', 'Automatik'], [3, 'Volkswagen Scirocco R', '14.990 €', '2013', '112.000 km', 'Benzin', 'Automatik'], [1, 'BMW 320i Coupé', '9.450 €', '2011', '148.200 km', 'Benzin', 'Schaltgetriebe'], [6, 'Citroën DS3', '6.200 €', '2014', '96.800 km', 'Benzin', 'Schaltgetriebe']];
const base = `@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:400 800;font-stretch:100% 125%}*{box-sizing:border-box;margin:0}body{font:16px/1.5 A;-webkit-font-smoothing:antialiased}h1,h2{font-weight:750;font-stretch:125%;letter-spacing:-.02em;line-height:1;text-wrap:balance}img{display:block;width:100%;object-fit:cover}a{color:inherit;text-decoration:none}.logo svg{height:30px;display:block}`;
const page = (css, body) => `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Konzept</title><style>${base}${css}</style><body>${body}`;
const nav = '<nav><a>Fahrzeuge</a><a>Auto verkaufen</a><a>Service</a><a>Kontakt</a></nav>';

writeFileSync(`${out}/a.html`, page(`
header{background:#0a0a0b;color:#fff;display:flex;justify-content:space-between;align-items:center;padding:22px 5vw}nav{display:flex;gap:28px;font-size:15px}
.h{background:#0a0a0b;color:#fff;display:grid;grid-template-columns:1fr 1.15fr;min-height:560px}.t{padding:64px 0 56px 5vw;display:flex;flex-direction:column;justify-content:center;gap:24px;position:relative;z-index:1}h1{font-size:clamp(38px,4.6vw,68px)}
.p{position:relative}.p img{height:100%;clip-path:polygon(30% 0,100% 0,100% 100%,0 100%);position:absolute;inset:0}.p:before{content:"";position:absolute;inset:0;background:linear-gradient(120deg,#EDB94C,#DD9A1C,#C67F0A);clip-path:polygon(27.5% 0,30.2% 0,.2% 100%,-2.5% 100%)}
.s{display:flex;background:#fff;color:#0a0a0b;max-width:520px}.s span{flex:1;padding:18px;color:#5b606a}.s b{background:linear-gradient(120deg,#EDB94C,#DD9A1C);padding:18px 26px}
.g{padding:64px 5vw;display:grid;grid-template-columns:repeat(4,1fr);gap:28px}.g img{aspect-ratio:4/3}.g h2{font-size:18px;letter-spacing:0;font-stretch:100%;margin:14px 0 4px}.g p{color:#5b606a;font-size:14px}.g b{font-size:22px;font-stretch:115%}
@media(max-width:700px){nav{display:none}.h{grid-template-columns:1fr;min-height:0}.p{order:-1;height:250px}.t{padding:28px 5vw 36px}.g{grid-template-columns:1fr}}`,
`<header><a class="logo">${logo('logo-kurz-dunkel')}</a>${nav}</header><section class="h"><div class="t"><h1>Ihr nächstes Auto steht in Dortmund.</h1><p>9 Gebrauchtwagen sind gerade verfügbar.</p><div class="s"><span>Diesel-Kombi bis 12.000 €</span><b>Suchen</b></div></div><div class="p"><img src="${img(4)}"></div></section><section class="g">${cars.map((c) => `<a><img src="${img(c[0])}"><h2>${c[1]}</h2><p>${c.slice(3).join(' · ')}</p><b>${c[2]}</b></a>`).join('')}</section>`));

writeFileSync(`${out}/b.html`, page(`
body{background:#0a0a0b;color:#fff}header{position:absolute;inset:0 0 auto;z-index:2;display:flex;justify-content:space-between;padding:26px 5vw}nav{display:flex;gap:28px;font-size:15px}
.h{position:relative;height:680px;display:flex;align-items:end;padding:0 5vw 56px}.h img{position:absolute;inset:0;height:100%}.h:after{content:"";position:absolute;inset:0;background:linear-gradient(#0a0a0b99,#0a0a0b00 35%,#0a0a0b 100%)}.h div{position:relative;z-index:1;max-width:900px}h1{font-size:clamp(40px,6.4vw,96px)}.h p{margin-top:18px;color:#c9ccd0}
.g{padding:40px 5vw 64px;display:grid;grid-template-columns:repeat(2,1fr);gap:4px}.g a{position:relative}.g img{aspect-ratio:16/9}.g div{position:absolute;inset:auto 0 0;padding:80px 24px 20px;background:linear-gradient(#0000,#000c);display:flex;justify-content:space-between;align-items:end}.g b{color:#EDB94C;font-size:22px}
@media(max-width:700px){nav{display:none}.h{height:560px}.g{grid-template-columns:1fr}}`,
`<header><a class="logo">${logo('logo-kurz-dunkel')}</a>${nav}</header><section class="h"><img src="${img(4)}"><div><h1>Einsteigen. Losfahren.</h1><p>Gebrauchtwagen bei Autosmaya in Dortmund</p></div></section><section class="g">${cars.map((c) => `<a><img src="${img(c[0])}"><div><span>${c[1]}<br><small>${c[3]} · ${c[4]}</small></span><b>${c[2]}</b></div></a>`).join('')}</section>`));

writeFileSync(`${out}/c.html`, page(`
header{display:flex;justify-content:space-between;align-items:center;padding:22px 5vw;border-bottom:1px solid #0a0a0b}nav{display:flex;gap:28px;font-size:15px}
.h{padding:56px 5vw 40px;display:flex;justify-content:space-between;align-items:end;gap:40px}h1{font-size:clamp(38px,5.4vw,80px);max-width:12ch}.h p{max-width:34ch;color:#5b606a}
table{width:90vw;margin:0 5vw 64px;border-collapse:collapse}td,th{text-align:left;padding:14px 16px 14px 0;border-top:1px solid #dcdee2;font-variant-numeric:tabular-nums}th{font-weight:500;color:#5b606a;font-size:14px}td img{width:150px;aspect-ratio:4/3}td:nth-child(2){font-weight:700;font-size:20px}td:last-child{font-weight:750;font-size:22px;font-stretch:115%;text-align:right}th:last-child{text-align:right}
@media(max-width:700px){nav{display:none}.h{display:block}.h p{margin-top:16px}td:nth-child(n+3):nth-child(-n+6),th:nth-child(n+3):nth-child(-n+6){display:none}td img{width:96px}td:nth-child(2){font-size:16px}td:last-child{font-size:17px;white-space:nowrap}}`,
`<header><a class="logo">${logo('logo-kurz-hell')}</a>${nav}</header><section class="h"><h1>9 Autos, alle Daten.</h1><p>Unser Bestand als Liste. Sortieren Sie nach dem, was Ihnen wichtig ist.</p></section><table><tr><th></th><th>Fahrzeug</th><th>Baujahr</th><th>Kilometer</th><th>Kraftstoff</th><th>Getriebe</th><th>Preis</th></tr>${cars.map((c) => `<tr><td><img src="${img(c[0])}"></td><td>${c[1]}</td>${c.slice(3).map((x) => `<td>${x}</td>`).join('')}<td>${c[2]}</td></tr>`).join('')}</table>`));
