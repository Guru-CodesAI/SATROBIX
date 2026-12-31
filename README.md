# SATROBIX

<div align="center">

**AI · Software · Aerospace Engineering**

A modern, fast, and fully responsive static website for SATROBIX, built with plain HTML, CSS, JavaScript, and locally bundled assets.

[Live site](https://satrobix.vercel.app/) · [Project repository](https://github.com/Guru-CodesAI/SATROBIX)

</div>

---

## ✨ Overview

SATROBIX showcases engineering projects, internships, courses, media, and team achievements in a focused single-page experience.

- Responsive desktop, tablet, and mobile layouts
- Interactive project gallery and achievement filters
- On-demand rocket test film playback
- Animated 3D satellite and Earth visualization
- Locally hosted fonts and optimized media
- SEO, Open Graph, Twitter Card, and structured metadata
- No runtime dependencies or build step

## 🚀 Quick Start

### Requirements

- Python 3
- A modern browser

### Preview locally

```bash
python -m http.server 8000 --directory dist
```

Open <http://localhost:8000>.

## 📁 Project Structure

```text
SATROBIX/
├── dist/
│   ├── index.html          # Page content and metadata
│   ├── style.css           # Theme, layout, and animations
│   ├── *.js                # Interactions and 3D rendering
│   ├── media/              # Logos and gallery imagery
│   ├── lab/                # Rocket test films and posters
│   ├── robots.txt
│   └── sitemap.xml
├── tools/
│   ├── compile.cjs         # Compiles the satellite mesh
│   ├── portable.py         # Creates a single-file edition
│   └── three.cjs           # Local Three.js distribution
├── vercel.json             # Vercel static deployment settings
└── README.md
```

## 🛠️ Editing

| Area | Files |
| --- | --- |
| Page content, links, cards, and SEO | `dist/index.html` |
| Visual theme and responsive design | `dist/style.css` |
| Gallery and media interactions | `dist/gallery.js`, `dist/interactions.js` |
| Enquiry and email behavior | `dist/enquiry.js` |
| 3D model and Earth rendering | `dist/model.js`, `dist/spacecraft.js` |

## 🎬 Optional Tools

The published site is already compiled and ready to serve.

Rebuild the satellite geometry:

```bash
node tools/compile.cjs
```

Create a portable single-file edition:

```bash
python tools/portable.py
```

This creates `SATROBIX.html`, containing the bundled site assets.

## ☁️ Deploy with Vercel

The repository includes `vercel.json` configured for the static `dist/` directory.

1. Import `Guru-CodesAI/SATROBIX` into Vercel.
2. Leave the build command empty.
3. Set the output directory to `dist`.
4. Deploy.

Alternatively, deploy from the repository root:

```bash
npx vercel
```

For Vercel production deployment:

```bash
npx vercel --prod
```

## 🌐 Hosting Notes

- Publish the contents of `dist/`, or deploy with the included Vercel configuration.
- Keep `robots.txt` and `sitemap.xml` at the published site root.
- Enable byte-range responses on static hosts so MP4 seeking works correctly.
- The canonical public URL is currently <https://satrobix.vercel.app/>.

## 🙏 Credits

- Earth imagery: NASA Blue Marble by Reto Stöckli, NASA Goddard Space Flight Center
- Satellite, test recordings, gallery assets, and branding: SATROBIX
- Font and Three.js license texts are included with their respective assets

---

<div align="center">

Made for SATROBIX

</div>
