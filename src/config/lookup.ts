/** Limits of the menu lookup, shared by the MCP tools, their schemas and every text that tells an agent how to use them. */

/** Domains per menu. A third one rarely held a term that was picked, and each adds a few thousand tokens. */
export const MENU_MAX_DOMAINS = 2;
/** Terms an agent is asked to pick from a menu. Later picks were mostly off-target and each costs a full record. */
export const MENU_MAX_PICKS = 3;
/** Slugs per get_terms call: covers a full pick, small enough to stay cheap. */
export const GET_TERMS_MAX = 5;
