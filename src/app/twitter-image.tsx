/**
 * Twitter/X uses the same card as Open Graph — re-export rather than maintain
 * a second design that would quietly drift out of sync.
 */
export { default, alt, size, contentType } from "./opengraph-image";
