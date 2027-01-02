export type AccountId = string;

const ACCOUNT_ID = /^acc-[1-9]\d*$/;

/** True when `text` looks like an account id, such as `acc-17`. */
export function isAccountId(text: string): boolean {
  return ACCOUNT_ID.test(text);
}

/** Checks that `text` is an account id. Throws a RangeError when it is not. */
export function accountId(text: string): AccountId {
  if (!isAccountId(text)) throw new RangeError(`not an account id: ${JSON.stringify(text)}`);
  return text;
}
