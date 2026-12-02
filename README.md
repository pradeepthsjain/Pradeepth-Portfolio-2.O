# Pradeepth — "Viewfinder" portfolio

Personal site: developer · photographer · cinematographer · FPV pilot · pianist · founder of QuickTake Photobooth.
Vanilla HTML/CSS/JS built with [Vite](https://vite.dev). No frameworks. The only runtime dependency is [three.js](https://threejs.org) for the 3D point clouds (hero + the five lens cards), loaded lazily as its own chunk so it never delays first paint.

## Run

```bash
npm install      # first time only
npm run dev      # http://localhost:5173 with hot reload
```

## Build

```bash
npm run build    # outputs the static site to dist/
npm run preview  # serves dist/ locally to check the production build
```

## Edit content

Almost all text you'll want to change is in **`src/data/content.js`**, so you don't need to touch the logic:

| What | Key in `content.js` |
|---|---|
| Email (Contact section + terminal `hire` / `contact`) | `email` |
| Social links (Contact buttons; `terminal: true` also lists one in the terminal) | `socials` |
| GitHub username for the contribution heatmap | `githubUser` |
| Rotating hero roles ("I write software…") | `roles` |
| Code-section shell: intro banner (`codeIntro`); its `~/projects/` folders, READMEs and `ls -l` come from `projects` | `codeIntro`, `projects` |
| Project cards (+ their one-liners in the terminal's `projects`) | `projects` |
| Photography gallery | `photos` |
| Cinematography reel | `reel` |
| Treks in the Trails section (+ terminal `treks`); add `profile: [...]` for a real elevation profile from a GPX | `treks` |
| Terminal command text (`whoami`, `about`, `skills`, …) | `terminal` |

The bio, facts, section headings and booth copy are still plain HTML in `index.html`.

### Photos

1. Export JPG/WebP, around 1600 px on the long edge (keep each under ~400 KB).
2. Put them in `public/photos/` (e.g. `public/photos/01.jpg`).
3. In `content.js → photos`, set `src: 'photos/01.jpg'`, `alt`, `exif`, and a `ratio` that matches the photo (`'4/5'`, `'3/2'`, …).

Images lazy-load and fade in over the gradient placeholder. If a file is missing, the gradient stays.

### Reel clips

1. Export short muted loops as MP4 (H.264). Aim for 720p, 5–15 s, under ~5 MB.
2. Put them in `public/reel/` (e.g. `public/reel/01.mp4`). An optional `poster` image can go next to them.
3. In `content.js → reel`, set `clip: 'reel/01.mp4'`.

Clips only download when their frame is near the screen, and play only while visible. With *reduced motion* turned on, clips show their first frame and don't play.

## Project structure

```
index.html            page markup (Vite entry)
public/photos/        gallery images  → served at /photos/…
public/reel/          reel clips      → served at /reel/…
src/data/content.js   editable content
src/styles/           base · sections · terminal · game · eggs
src/js/
  main.js             wires everything up (init order matters, see comments)
  utils.js            $, $$, wait, reduced-motion flag, audio + beep, safe localStorage
  loader.js hero.js cursor.js reveal.js heatmap.js projects.js booth.js
  gallery.js reel.js fpv.js trails.js piano.js game.js eggs.js terminal.js
  scene3d.js          hero 3D: the laptop "build" film (code types, compiles, ✓) behind the name
  lens3d.js           "Five lenses" 3D films: code compiles, shutter + print, FPV run, summit climb, arpeggio
  pointkit.js         point-sampling helpers shared by both
  shell.js            Code-section zsh: ls / cd / cat / tree / open . over ~/projects (built from content.projects)
```

Shared state is imported, not global: `termOpen()` comes from `terminal.js`, and `egg()` / `trackChord()` from `eggs.js`.

## Deploy (with your custom domain)

Every host below takes the same settings: **build command** `npm run build`, **output directory** `dist`.
Push this folder to a GitHub repo first.

### Cloudflare Pages
1. Dashboard → *Workers & Pages* → *Create* → *Pages* → *Connect to Git* → pick the repo.
2. Framework preset: *Vite* (or None). Build command `npm run build`, output `dist`.
3. After the first deploy, open *Custom domains* → *Set up a custom domain* → enter `yourdomain.com`.
   If the domain is already on Cloudflare, DNS is added for you. Otherwise, add the CNAME it shows at your registrar.

### Netlify
1. *Add new site* → *Import an existing project* → pick the repo.
2. Build command `npm run build`, publish directory `dist`.
3. *Domain management* → *Add a domain* → enter yours. Then either point your registrar's nameservers to Netlify DNS, or add the `A`/`CNAME` records Netlify shows.

### Vercel
1. *Add New → Project* → import the repo. Vercel detects Vite (build `npm run build`, output `dist`).
2. *Settings → Domains* → add `yourdomain.com` and `www.yourdomain.com`.
3. At your registrar, add the records Vercel shows (an `A` record for the apex, a `CNAME` for `www`).

HTTPS certificates are issued automatically on all three. The site is served from the domain root (`base: '/'` in `vite.config.js`). Change `base` only if you host it under a sub-path.

## Still to fill in

- Email: `content.js → email`
- Social links: `content.js → socials`
- GitHub username: `content.js → githubUser` (the heatmap shows demo data until it's set)
- Real photos, reel clips, and verified project descriptions
