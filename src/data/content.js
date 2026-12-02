/* ==========================================================
   EDITABLE CONTENT
   Change text here — no need to touch the logic in src/js/.
   Strings marked (HTML) may contain markup; terminal colour classes:
     <span class="s">green</span>  <span class="k">amber</span>
     <span class="p">cyan</span>   <span class="d">dim</span>   <span class="e">red</span>
   ========================================================== */

/* ---------- Contact ---------- */
export const email = 'hello@yourdomain.com';            // EDIT

// Contact-section buttons, in order. `terminal: true` also lists it in the terminal's `contact` command.
export const socials = [
  { label: 'GitHub',    url: 'https://github.com/pradeepthsjain', terminal: true },
  { label: 'Instagram', url: 'https://instagram.com/', terminal: true },   // EDIT
  { label: 'YouTube',   url: 'https://youtube.com/' },                     // EDIT
  { label: 'LinkedIn',  url: 'https://linkedin.com/' },                    // EDIT
  { label: 'QuickTake Photobooth', url: '#booth' },
];

/* ---------- GitHub heatmap ---------- */
// Leave as 'your-github-username' to show demo data.
export const githubUser = 'pradeepthsjain';

/* ---------- Hero ---------- */
// Rotates after "I build …"
export const roles = ['desktop apps', 'Flutter apps', 'backends & APIs', 'automation pipelines', 'photobooth software', 'kiosk systems'];
// Tech stack shown in the bottom-left of the hero viewfinder
export const heroStack = ['Flutter', 'Python', 'Node.js', 'C#', 'Windows'];

/* ---------- Code section: typing terminal ---------- */
// [class, text] — class: 'p' prompt (cyan), 's' green, 'k' amber, '' plain
export const codeIntro = [
  ['p', '$ '], ['', 'whoami\n'], ['s', 'pradeepth — developer, 24, bangalore\n'],
  ['p', '$ '], ['', 'cat stack.txt\n'], ['', 'flutter  python  node.js  windows  hardware\n'],
  ['p', '$ '], ['', './build --client="you" --scope=end-to-end\n'],
  ['k', '✓ requirement understood\n✓ ui · backend · hardware integration\n✓ shipped & supported\n'],
];

/* ---------- Projects ---------- */
// Cards in the Code section. `term` = the one-liner in the terminal's `projects` command (omit to hide it there).
export const projects = [
  {
    code: 'P—01', status: 'Live', title: 'Photobooth Studio',
    desc: 'A production photobooth application for Windows, built for venue and event owners. Camera control, live preview, templates, printing and payments — sold as software and inside complete booth setups.',
    stack: ['Windows', 'Camera SDK', 'Printing', 'Payments'],
    term: { name: 'Photobooth Studio', line: 'Windows photobooth app for venues & events' },
  },
  {
    code: 'P—02', status: 'Live', title: 'Framr',
    desc: 'Flutter app for photo-frame templates — auto box detection to place photos into frames, licensing for resellers, and direct thermal printing.',
    stack: ['Flutter', 'Dart', 'Image detection', 'Thermal print'],
    term: { name: 'Framr', line: 'Flutter frame templates + thermal printing' },
  },
  {
    code: 'P—03', status: 'Live', title: 'QuickTake 100',
    desc: 'A vintage film-look photo filter written from scratch in Python — grain, halation and colour response tuned by eye — being exposed through a FastAPI service for the apps.',
    stack: ['Python', 'Image processing', 'FastAPI'],
    term: { name: 'QuickTake 100', line: 'vintage film filter in Python' },
  },
  {
    code: 'P—04', status: 'In progress', wip: true, title: 'Virtual Try-On Kiosk',
    desc: 'A retail kiosk for clothing stores: scan a barcode on the tag and see yourself wearing it in a short live try-on.',
    stack: ['Computer vision', 'Kiosk', 'Retail'],
    term: { name: 'Try-On Kiosk', line: 'barcode → live virtual try-on' },
  },
  {
    code: 'P—05', status: 'Live', title: 'Sales Pipeline',
    desc: 'Replaced a daily manual routine of MongoDB → Excel → WhatsApp with an automated Node.js pipeline that builds and sends the reports on its own.',
    stack: ['Node.js', 'MongoDB', 'Automation'],
    term: { name: 'Sales Pipeline', line: 'MongoDB → reports → WhatsApp, automated' },
  },
  {
    code: 'P—∞', status: 'Open for work', wip: true, title: 'Your idea, built',
    desc: "Freelance custom software. Tell me what you need — I'll scope it, build it end-to-end, and hand you something that works on day one.",
    stack: ['Custom builds', 'Freelance'],
  },
];

/* ---------- Photography ---------- */
// Files go in public/photos/. `ratio` sets the frame shape (match your photo).
// `placeholder` (p1–p6) is the gradient shown while loading or if the file is missing.
export const photos = [
  { src: 'photos/01.jpg', alt: 'Photograph 1', ratio: '4/5', placeholder: 'p1', exif: ['35MM · F/2',    '1/250 · ISO 100']  },
  { src: 'photos/02.jpg', alt: 'Photograph 2', ratio: '3/2', placeholder: 'p2', exif: ['50MM · F/1.8',  '1/60 · ISO 1600']  },
  { src: 'photos/03.jpg', alt: 'Photograph 3', ratio: '1/1', placeholder: 'p3', exif: ['24MM · F/8',    '1/500 · ISO 200']  },
  { src: 'photos/04.jpg', alt: 'Photograph 4', ratio: '2/3', placeholder: 'p4', exif: ['85MM · F/1.4',  '1/200 · ISO 400']  },
  { src: 'photos/05.jpg', alt: 'Photograph 5', ratio: '3/2', placeholder: 'p5', exif: ['16MM · F/11',   '1/125 · ISO 100']  },
  { src: 'photos/06.jpg', alt: 'Photograph 6', ratio: '4/5', placeholder: 'p6', exif: ['35MM · F/2.8',  '1/30 · ISO 3200']  },
];

/* ---------- Cinematography reel ---------- */
// Muted looping clips in public/reel/ (MP4/H.264 or WebM; keep them short & small, ~2–6 MB).
// `poster` is optional (an image path). `placeholder` (f1–f6) shows until the clip loads.
export const reel = [
  { title: 'Event films',    clip: 'reel/01.mp4', placeholder: 'f1', label: 'Reel 01', duration: '00:01:24' },
  { title: 'FPV dives',      clip: 'reel/02.mp4', placeholder: 'f2', label: 'Reel 02', duration: '00:00:48' },
  { title: 'Portrait films', clip: 'reel/03.mp4', placeholder: 'f3', label: 'Reel 03', duration: '00:02:10' },
  { title: 'Brand spots',    clip: 'reel/04.mp4', placeholder: 'f4', label: 'Reel 04', duration: '00:00:30' },
  { title: 'Short films',    clip: 'reel/05.mp4', placeholder: 'f5', label: 'Reel 05', duration: '00:06:12' },
  { title: 'Booth BTS',      clip: 'reel/06.mp4', placeholder: 'f6', label: 'Reel 06', duration: '00:01:02' },
];

/* ---------- Trekking ---------- */
// ⚠ SAMPLE ENTRIES — replace with the treks you've actually done.
// start / summit = altitude in metres at the trailhead / top, km = trail distance to the summit.
// The elevation profile is generated from these numbers. For a real profile, add
//   profile: [600, 640, 710, …, 1646]   // elevations (m) sampled evenly along the trail, e.g. from a GPX export
export const treks = [
  { name: 'Kalsubai',         region: 'Sahyadri · Maharashtra',  start: 600, summit: 1646, km: 6.5, year: 2022, note: 'The highest point in Maharashtra.' },
  { name: 'Harishchandragad', region: 'Sahyadri · Maharashtra',  start: 700, summit: 1424, km: 9,   year: 2023, note: 'Konkan Kada at sunrise.' },
  { name: 'Skandagiri',       region: 'Chikkaballapur · Karnataka', start: 900, summit: 1450, km: 4.5, year: 2024, note: 'Night climb, sunrise above the clouds.' },
  { name: 'Kudremukh',        region: 'Western Ghats · Karnataka', start: 800, summit: 1894, km: 10,  year: 2025, note: 'Rolling grassland all the way up.' },
  { name: 'Kumara Parvatha',  region: 'Western Ghats · Karnataka', start: 150, summit: 1712, km: 11,  year: 2025, note: 'The toughest one so far.' },
];

/* ---------- Terminal (press "/") ---------- */
// (HTML) Output of each command. hire/contact/projects are built from the data above.
export const terminal = {
  whoami: `pradeepth — 24 · software developer · Bangalore <span class="d">(native: Mumbai)</span>
founder @ QuickTake Photobooth · photographer · cinematographer · FPV pilot · trekker · pianist`,
  about: `I build software end-to-end — apps, backends, hardware integrations.
I also build the photobooth machines that run that software, through QuickTake.
When I'm not coding I'm behind a camera, flying FPV, or at the piano.`,
  skills: `<span class="k">lang</span>     Dart · Python · JavaScript/Node.js · C#
<span class="k">apps</span>     Flutter · Windows desktop · FastAPI · MongoDB
<span class="k">hw</span>       cameras · thermal/photo printers · kiosks · payments
<span class="k">craft</span>    photography · cinematography · colour · FPV`,
  quicktake: `QuickTake Photobooth — booth structures, photobooth software & complete setups.
100+ clients across India. <span class="d">run 'goto booth' (try the button there)</span>`,
  hobbies: `📷 photography   🎬 cinematography   🛸 FPV drones   🥾 trekking   🎹 piano   🎮 games`,
  hire: `<span class="s">✓ available for freelance</span> — custom software, built to your requirement.
Send the idea, I'll send back a scope.`,
};
