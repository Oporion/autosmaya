/** Tagsüber hell, nachts dunkel: nach der Uhrzeit in Dortmund, von 19 bis 7 Uhr ist Nacht (um 19 Uhr schließt der Hof). */
export const NACHT_AB = 19; export const NACHT_BIS = 7;
/** Läuft im <head> vor dem ersten Bild, damit nichts umspringt. Die Seiten selbst bleiben für alle gleich und zwischenspeicherbar. */
export const zeitSkript = `(function(){window.zeitJetzt=function(){var h=parseInt(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Europe/Berlin'}).format(new Date()),10);return h>=${NACHT_AB}||h<${NACHT_BIS}?'nacht':'tag'};var z=null;try{z=sessionStorage.getItem('ansicht')}catch(e){}document.documentElement.dataset.zeit=z==='tag'||z==='nacht'?z:window.zeitJetzt()})()`;
