# Software Packager

**Open the website: https://naveenraj666.github.io/softwarepackager/**

Static website for softwarepackager.com: silent install switches for 9,700+ apps, with site-wide search and a form to suggest switches, PSADT v4 snippets, a 33-lesson application packaging course with diagrams and downloadable templates, a 40-lesson Intune course covering MD-102, a silent switch search on the home page, real packaging issues, Intune guides and 93 interview questions.

Plain HTML, CSS and JavaScript with no build step, so GitHub Pages can serve it as it is.

- `index.html` is the home page with the 3D box (`assets/unpack.js`, which loads `assets/three.module.min.js` only on devices that can run it well).
- `assets/switches.json` holds the app list for the Silent switches search. Its data comes from the winget-pkgs community repository (MIT licence) and the Chocolatey community packages (Apache 2.0 licence).
- `sitemap.xml` and `robots.txt` are for hosting at softwarepackager.com. Add the custom domain in Settings > Pages once its DNS records point to GitHub.
