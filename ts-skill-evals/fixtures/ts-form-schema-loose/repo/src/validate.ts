export interface ValidationResult {
  valid: boolean;
  errors?: Record<string, string>;
  data?: any;
}

/** Browsers send an empty string for an empty input, and some clients send null. */
export function isMissing(value: any): boolean {
  return value === undefined || value === null || value === "";
}

function isObject(body: any): boolean {
  return typeof body === "object" && body !== null && !Array.isArray(body);
}

export function validateBooking(body: any): ValidationResult {
  if (!isObject(body)) {
    return { valid: false, errors: { _form: "expected a form" } };
  }
  const errors: Record<string, string> = {};
  const data: any = {};

  if (isMissing(body.name)) errors["name"] = "name is required";
  else if (typeof body.name !== "string" || body.name.trim() === "") errors["name"] = "name must be text";
  else data.name = body.name.trim();

  if (isMissing(body.email)) errors["email"] = "email is required";
  else if (typeof body.email !== "string" || body.email.trim() === "") errors["email"] = "email must be text";
  else data.email = body.email.trim();

  if (isMissing(body.workshop)) errors["workshop"] = "workshop is required";
  else if (!["intro-to-pottery", "wheel-throwing", "glazing"].includes(body.workshop))
    errors["workshop"] = "unknown workshop";
  else data.workshop = body.workshop;

  if (isMissing(body.seats)) errors["seats"] = "seats is required";
  else if (typeof body.seats === "number" && Number.isInteger(body.seats)) data.seats = body.seats;
  else if (typeof body.seats === "string" && /^-?[0-9]+$/.test(body.seats)) data.seats = Number(body.seats);
  else errors["seats"] = "seats must be a whole number";

  if (isMissing(body.newsletter)) data.newsletter = false;
  else if (body.newsletter === true || body.newsletter === "on" || body.newsletter === "true") data.newsletter = true;
  else if (body.newsletter === false || body.newsletter === "false") data.newsletter = false;
  else errors["newsletter"] = "newsletter must be a checkbox";

  if (isMissing(body.notes)) data.notes = undefined;
  else if (typeof body.notes !== "string" || body.notes.trim() === "") errors["notes"] = "notes must be text";
  else data.notes = body.notes.trim();

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  return { valid: true, data };
}

export function validateContact(body: any): ValidationResult {
  if (!isObject(body)) {
    return { valid: false, errors: { _form: "expected a form" } };
  }
  const errors: Record<string, string> = {};
  const data: any = {};

  for (const key of ["name", "email", "message"]) {
    const value = body[key];
    if (isMissing(value)) errors[key] = key + " is required";
    else if (typeof value !== "string" || value.trim() === "") errors[key] = key + " must be text";
    else data[key] = value.trim();
  }

  if (isMissing(body.topic)) errors["topic"] = "topic is required";
  else if (!["general", "private-event", "gift-card"].includes(body.topic)) errors["topic"] = "unknown topic";
  else data.topic = body.topic;

  if (isMissing(body.phone)) data.phone = undefined;
  else if (typeof body.phone !== "string" || body.phone.trim() === "") errors["phone"] = "phone must be text";
  else data.phone = body.phone.trim();

  if (isMissing(body.copyMe)) data.copyMe = false;
  else if (body.copyMe === true || body.copyMe === "on" || body.copyMe === "true") data.copyMe = true;
  else if (body.copyMe === false || body.copyMe === "false") data.copyMe = false;
  else errors["copyMe"] = "copyMe must be a checkbox";

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  return { valid: true, data };
}
