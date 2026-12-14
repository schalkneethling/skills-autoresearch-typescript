import type { Settings } from "./settings.ts";
import { stylesheetFor } from "./styles.ts";

/** The HTML for the settings page. */
export function renderPage(settings: Settings): string {
  return [
    "<!doctype html>",
    "<html>",
    "<head>",
    `<title>${settings.name}</title>`,
    `<link rel="stylesheet" href="${stylesheetFor(settings)}">`,
    "</head>",
    `<body class="page theme-${settings.theme}">`,
    "</body>",
    "</html>"
  ].join("\n");
}
