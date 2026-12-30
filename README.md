# Software Packager

**Open the website: https://naveenraj666.github.io/softwarepackager/**

Static website for softwarepackager.com: silent install switches for 10,000+ apps, PSADT v4 snippets, twelve application packaging classes, real packaging issues and Intune guides.

Plain HTML, CSS and JavaScript with no build step, so GitHub Pages can serve it as it is.

- `index.html` is the home page with the 3D box (`assets/unpack.js`, which loads `assets/three.module.min.js` only on devices that can run it well).
- `assets/switches.json` holds the app list for the Silent switches search. Its data comes from the winget-pkgs community repository (MIT licence) and the Chocolatey community packages (Apache 2.0 licence).
- `sitemap.xml`, `robots.txt` and `CNAME` are for hosting at softwarepackager.com.
