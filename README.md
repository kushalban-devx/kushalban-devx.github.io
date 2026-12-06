# Portfolio site (GitHub Pages)

Static developer CV / portfolio, currently in "coming soon" mode with sample data. No build step and no dependencies: plain HTML, CSS and JS.

## Edit the content
Everything on the page and in the résumé PDF comes from one file: **`data/profile.json`**.
Change the text there (name, title, summary, skills, experience, projects, education).

- The entries marked as samples ("Example Tech Co.", "Sample Labs", "Example University", the two sample projects, "Your City, Country") are **placeholders**. Replace them with real information.
- When you are done, set `"sample_data": false`. That removes the yellow bar on the site, the "sample data" footer text and the footer note in the PDF.
- **Add a project:** copy one entry in `"projects"` and change it. `"category"` (for example `"Web"`, `"Tools"`, `"AI & Data"`) creates the filter buttons automatically, so a new category just appears. `"image"` is a screenshot path (or `null`), and `"link"` is the repo URL (or `null`, which shows `"note"` instead). Remove `"sample": true` once a project is real.
- The "Case study: PDF Chunk Lab" block (screenshots and benchmark table) shows only while a project has `"case_study": true`. Delete that flag, or the project, and the block disappears.
- **Add a job, degree or certification:** copy an entry in `"experience"`, `"education"` or `"certifications"`.

## Rebuild the résumé PDF
After editing `data/profile.json`:

```powershell
pip install fpdf2
python tools/build_resume.py
```

This overwrites `assets/Resume_Sample.pdf` (the path set in `"resume"`), which the "Download résumé" buttons point to. (If you change the name, change `"resume"` in the JSON too.)

## Preview locally
The page loads `data/profile.json`, so open it through a small server, not by double-clicking the file:

```powershell
python -m http.server 8099
```

Then open http://127.0.0.1:8099 and stop the server with `Ctrl+C`.

## Publish
Create a **public** repo named exactly `<your-github-username>.github.io`, push these files to `main`, then in the repo go to Settings → Pages → Deploy from a branch → `main` / root. The site appears at `https://<your-github-username>.github.io` within a minute or two. Note that the address itself contains your GitHub username.

## Coming-soon mode
`"coming_soon": { "enabled": true, ... }` in `data/profile.json` shows the yellow "coming soon" bar, a "Coming soon" badge in the header and a "More coming soon" card in the project grid. Set `"enabled": false` when the site is ready.

## Files
```
index.html            page structure
assets/css/style.css  styling (dark/light theme)
assets/js/app.js      fills the page from data/profile.json
assets/img/           PDF Chunk Lab screenshots
assets/*.pdf          generated résumé
data/profile.json     all content
tools/build_resume.py résumé PDF generator
```
