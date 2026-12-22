/** Turns a title into a lowercase, dash-separated identifier made of a-z and 0-9. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Like `slugify`, but a letter with an accent becomes its plain letter instead of a dash. */
export function slugifyPlain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^A-Za-z0-9]+/g, "-");
}
