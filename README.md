# SATROBIX

The website in `dist/` is ready to serve as a static site. It includes the four rocket test films, the photo archive, both logo sizes, the 3D scene and local fonts. No install or build step is needed.

## Local preview

Run this command from the unzipped folder and visit http://localhost:8000 in a browser.

```sh
python -m http.server 8000 --directory dist
```

For Vercel, use the Other preset, leave the build command empty and set the output directory to `dist`. For any static host, publish only the contents of `dist/`. Keep the original folder structure and enable byte-range responses for MP4 seeking.

## Editing the site

- Edit section text, links, video descriptions and team cards in `dist/index.html`. Use `dist/style.css` for the colours, typography, responsive breakpoints and animation.
- The original logo is in `dist/media/satrobix.webp`. The navigation uses a smaller version and the favicon is a PNG. The circular frames are CSS.
- All ten enquiry buttons open the SATROBIX [Google Form](https://forms.gle/ygKxfkXN6jQgqt5dA) on demand. The markup also includes a direct link for visitors without JavaScript. The Google-hosted form handles responses and confirmation. Email remains available using the Email instead button.
- Edit the `satrobix-forms` configuration in `dist/index.html` to change the responder URL. Use a full Google Forms `viewform` address. Update the no-script link if you replace the form. The optional `internship` value is empty. Visitors select a topic inside Google Forms. For automatic topic selection, supply a pre-filled link from that same form with only Internship selected.
- `dist/enquiry.js` handles mobile dialog controls and topic-based email routing. The email fallback copies the message locally. Paste it into your email app to send. To revert to email-only, clear the responder value and remove the no-script link.
- The four MP4s in `dist/lab/` are optimised 540 × 960 copies with audio. Each card uses a WebP still. The hosted page attaches a single video source when the visitor chooses a film. The close button releases the source.
- `dist/gallery.js` handles the achievement filters, photo viewer and project links. `dist/interactions.js` handles the video player, scroll progress, section reveals and pointer tilt.
- `dist/model.js` renders a 3D mesh and a moving projection of Earth. Drag the satellite or use its arrow keys. Home resets the view. Pause stops automatic motion. The renderer stops drawing outside the viewport and when the tab is hidden.

## Optional rebuilds

The mesh is already compiled. After changing the satellite geometry in `tools/compile.cjs`, run `node tools/compile.cjs` to regenerate `dist/spacecraft.js`. The build uses a local Three.js distribution. The browser only loads the compiled geometry and renderer.

For a portable single-file edition, run `python tools/portable.py`. The resulting `SATROBIX.html` includes the four MP4s, images, fonts and scripts. Open it directly in a modern browser. Use the split files for hosting so visitors can load only the recordings they select.

## Credits

NASA Blue Marble Earth imagery by Reto Stöckli, NASA Goddard Space Flight Center. See the attribution in the site footer. The font and Three.js licence texts are included with their respective files. The logo, test recordings and gallery materials were supplied for SATROBIX.

## Search and sharing

The canonical URL for the single page is https://satrobix.vercel.app/. The title, summary, Open Graph tags, X card and Schema.org data live in `dist/index.html`. When changing team information, edit both the visible cards and the corresponding members in the JSON-LD. The site uses the official SATROBIX artwork for link previews.

Keep `robots.txt` and `sitemap.xml` at the root of the published site. Only the home page is listed since all sections share that document. If the public domain changes, update the URL throughout `index.html`, `robots.txt` and `sitemap.xml` and rebuild the portable file. The private preview is for review. Search engines need access to the public deployment.
