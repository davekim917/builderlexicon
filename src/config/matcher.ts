/**
 * Who the website box tells visitors may get their text: the first part of MATCH_MODEL in wrangler.jsonc. The page sends
 * it with every request, and the server runs the model only when it still matches.
 */
export const TEXT_GOES_TO = 'openai';
