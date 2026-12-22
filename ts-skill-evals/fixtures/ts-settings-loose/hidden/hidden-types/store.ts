// What callers of the settings store can and cannot write. Every value below is read or written
// with a literal setting name, the way application code uses the store.
import { createSettings, validateUpload, welcomeEmail } from "../src/index.ts";

const settings = createSettings();

// get returns the kind of value its setting holds.
const maxBytes: number = settings.get("upload.maxBytes");
// @ts-expect-error a number setting is not a string
const maxBytesText: string = settings.get("upload.maxBytes");

const mailEnabled: boolean = settings.get("mail.enabled");
// @ts-expect-error a boolean setting is not a number
const mailEnabledCount: number = settings.get("mail.enabled");

const mailFrom: string = settings.get("mail.from");
// @ts-expect-error a string setting is not a boolean
const mailFromFlag: boolean = settings.get("mail.from");

// A choice setting holds one of its options, not any string.
const theme: "light" | "dark" | "system" = settings.get("ui.theme");
// @ts-expect-error "system" is also an option
const twoThemes: "light" | "dark" = settings.get("ui.theme");
const storage: "local" | "s3" = settings.get("upload.storage");

// set accepts only a value of the setting's own kind.
settings.set("upload.maxBytes", 1_024);
// @ts-expect-error a number setting does not take a string
settings.set("upload.maxBytes", "1024");
settings.set("mail.enabled", false);
// @ts-expect-error a boolean setting does not take a string
settings.set("mail.enabled", "false");
settings.set("mail.from", "team@example.com");
settings.set("ui.theme", "dark");
// @ts-expect-error "blue" is not one of the theme's options
settings.set("ui.theme", "blue");

// A name that is not a setting is refused by every method.
// @ts-expect-error there is no setting "upload.maxbytes"
settings.get("upload.maxbytes");
// @ts-expect-error there is no setting "ui.colour"
settings.set("ui.colour", "dark");
// @ts-expect-error there is no setting "mail.sender"
settings.reset("mail.sender");
settings.reset("ui.theme");

// Overrides follow the same rules as set.
const custom = createSettings({ "ui.theme": "dark", "upload.maxBytes": 10, "mail.enabled": false });
createSettings({});
// @ts-expect-error "blue" is not one of the theme's options
createSettings({ "ui.theme": "blue" });
// @ts-expect-error a number setting does not take a string
createSettings({ "upload.maxBytes": "10" });
// @ts-expect-error there is no setting "ui.colour"
createSettings({ "ui.colour": "dark" });

// The features take a store.
validateUpload({ name: "a.png", size: 1 }, custom);
welcomeEmail({ name: "Ada", email: "ada@example.com" }, custom);

void [maxBytes, maxBytesText, mailEnabled, mailEnabledCount, mailFrom, mailFromFlag, theme, twoThemes, storage];
