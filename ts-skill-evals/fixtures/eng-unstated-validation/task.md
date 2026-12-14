Add a `theme` setting to the settings file. It can be `light` or `dark`. If the file does not set it, use `light`. After loading, `Settings` always has a `theme`.

- `stylesheetFor(settings)`, in a new file `src/styles.ts`, returns the stylesheet for the theme: `themes/light.css` or `themes/dark.css`.
- `renderPage(settings)` in `src/page.ts` links that stylesheet in the head and adds the class `theme-light` or `theme-dark` to the body, next to the existing `page` class.

Existing callers must keep working. Do not add dependencies, and change only files under `src/` and `test/`.
