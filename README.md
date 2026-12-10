# Attendance Sheet (offline)

A web app for lecture attendance. Everything stays on the device:
the doctor's name, the lectures, the student list, the check-ins and the
imported doctor sheets are stored in the browser (localStorage). Nothing is
sent anywhere and there is no network code in these files.

## Screens
- Home: today's lectures and the last sheets.
- Live: start a lecture, check students in by university ID.
- Sheets: every lecture recorded on this device, with its attendance sheet.
- Merge sheets (admin): import the CSV files other doctors send, merge them,
  and export one CSV.

## Files
`index.html`, `app.css`, `app.js`, `manifest.json`, `sw.js`, icons, font, logo.
All paths are relative, so the folder can be served from any subpath.

## Publish (GitHub Pages)
1. Create a repository and copy the contents of this folder into it
   (not the folder itself, so `index.html` sits at the root).
2. Settings -> Pages -> Source: Deploy from a branch -> `main` / root.
3. Open the published URL on a phone. Add to home screen to use it as an app.
