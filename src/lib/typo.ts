/** Espace insécable avant les signes doubles : « Mulhouse : 299 » ne se coupe pas avant les deux-points. */
export function insecable(texte: string) {
  return texte.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
}
