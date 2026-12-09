const allowIndexingValue = process.env.NEXT_PUBLIC_ALLOW_INDEXING;

/**
 * Indexing is opt-in. Only the exact value "true" enables it; unset or any
 * other value keeps the site out of search engines.
 */
export const allowIndexing = allowIndexingValue === "true";
