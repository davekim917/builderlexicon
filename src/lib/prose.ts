/** Dashes read as a tic when every sentence has one: a single dash becomes a colon, a pair becomes commas. */
export function undash(s: string): string {
  const n = s.split(' — ').length - 1;
  if (!n) return s;
  return s.replaceAll(' — ', n === 1 && !s.includes(':') ? ': ' : ', ');
}
/** Names and one-liners are shown as plain text, so code marks come off. */
export const plainText = (s: string) => undash(s.replaceAll('`', ''));
