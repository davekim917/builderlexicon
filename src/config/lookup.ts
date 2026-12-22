/** Limits of the concept lookup, shared by the MCP tools, their schemas and every text that tells an agent how to use them. */

/** Concepts an agent is asked to name for one request. */
export const LOOKUP_CONCEPTS = '2-5';
/** Closest terms taken from the index for each concept. */
export const CANDIDATES_PER_CONCEPT = 5;
/** Terms in one answer, one line each: long enough to hold the needed term nearly every time, short enough to stay cheap. */
export const MAX_CANDIDATES = 15;
/** Terms an agent is asked to pick from the candidates. Later picks were mostly off-target, and each costs a full record. */
export const MAX_PICKS = 2;
/** Slugs per get_terms call: covers a full pick, small enough to stay cheap. */
export const GET_TERMS_MAX = 5;
