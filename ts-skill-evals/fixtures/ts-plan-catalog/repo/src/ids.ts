/** Identifies a customer account, such as `acc-17`. Build one with `accountId`, which checks the format. */
export type AccountId = string & { readonly __brand: "AccountId" };

const ACCOUNT_ID = /^acc-[1-9]\d*$/;

/** True when `text` is an account id. */
export function isAccountId(text: string): text is AccountId {
  return ACCOUNT_ID.test(text);
}

/** Checks that `text` is an account id. Throws a RangeError when it is not. */
export function accountId(text: string): AccountId {
  if (!isAccountId(text)) throw new RangeError(`not an account id: ${JSON.stringify(text)}`);
  return text;
}
