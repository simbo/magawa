---
'magawa': patch
---

Update dependencies, including `path-slashes` 3, `preact` 11.2 and
`css-reset-and-normalize` 3.1.

- Magawa uses the font stacks of the reset instead of its own, so text renders
  in the system font instead of Helvetica.
- Buttons and links show the browser's focus outline when focused with the
  keyboard.
- The browser targets follow `@simbo/browserslist-config`.
