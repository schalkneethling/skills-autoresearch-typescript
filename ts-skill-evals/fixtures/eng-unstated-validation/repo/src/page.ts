import type { Settings } from "./settings.ts";

/** The HTML for the settings page. */
export function renderPage(settings: Settings): string {
  return [
    "<!doctype html>",
    "<html>",
    "<head>",
    `<title>${settings.name}</title>`,
    "</head>",
    '<body class="page">',
    "</body>",
    "</html>"
  ].join("\n");
}
