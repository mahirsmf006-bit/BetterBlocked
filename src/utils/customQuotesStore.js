/**
 * Centralized store for user-created custom quotes.
 *
 * Currently in-memory only — quotes are lost on app restart.
 * To add persistence later, swap the backing store in this file
 * (e.g. AsyncStorage) without changing any consumers.
 */

let _quotes = [];

/** Get all saved custom quotes. */
export function getCustomQuotes() {
  return _quotes;
}

/** Replace the entire custom quotes list. */
export function setCustomQuotes(quotes) {
  _quotes = quotes;
}

/** Add a single quote and return the updated list. */
export function addCustomQuote(quote) {
  _quotes = [..._quotes, quote];
  return _quotes;
}

/** Remove a quote by index and return the updated list. */
export function removeCustomQuote(index) {
  _quotes = _quotes.filter((_, i) => i !== index);
  return _quotes;
}
