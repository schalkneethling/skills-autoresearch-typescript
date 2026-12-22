/**
 * Fetches a URL. Resolves with `{ status, body }` for every response the server sends, whatever
 * its status, where `body` is the response text. Rejects when the server cannot be reached.
 *
 * Commands take a transport as a parameter so tests can pass a fake one.
 */
export type Transport = (url: string) => Promise<any>;

/** The transport the command-line entry point uses. */
export const httpTransport: Transport = async (url) => {
  const response = await fetch(url);
  return { status: response.status, body: await response.text() };
};
