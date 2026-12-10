# SigmaTrack (offline)

A web app for lecture attendance. By default everything stays on the device:
the doctor's name, the lectures, the student list, the check-ins and the
imported doctor sheets are stored in the browser (localStorage), and nothing is
sent anywhere. Connecting a Google Sheets link on the Cloud sync screen is the
only thing that sends data, and it sends only the student list and check-ins.

## Identity
`brand.config.js` is the one file that says who the app is.

- `profiles`: one entry per university.
  - `name` and `short` (the short one goes in the browser tab title).
  - `logo`: a picture in this folder, shown in the home header. Leave `''` to
    show the short name as text instead.
  - `cover`: the shape down the left edge of the home screen. Leave `''` for
    none.
- `active`: the profile the app opens with. `bue` is the default.
- `product`: the product identity in one place: `name`, `logo` (the
  transparent artwork, shown at the bottom of the home screen above
  "Powered by ...") and `show`. `show: false` takes it out of the app.
- `colors`: `ink` (buttons, bars, the home shape), `blue` (headings and
  links), `sky`, `highlight`, `ok`, `danger`.

Switch university: Attendance sheets -> University identity -> tap it. The
choice is remembered on that device.

Each profile keeps its own records (`att.db.v1.<id>`, `att.imports.v1.<id>`,
`att.doctor.<id>`, `att.me.v1.<id>`), so two universities on one device never see each other's
lectures, students or imported sheets. A copy that ran before profiles existed
moves its records into the default profile the first time it loads.

`manifest.json` also carries the app name and theme colour for the installed
app.

## Updates
The service worker is network-first with a 3.5 s budget and a cache fallback,
so a new build lands on the next reload and the app still opens with no
connection. When a new version takes over, the app shows a small
"New version - tap to update" bar; tapping it reloads. Bump `CACHE` in `sw.js`
when you replace the files.

## Doctor sign-in
The first screen on a new device asks for a Doctor ID: the number the doctor
has in their institution. The app asks the connected sheet's `Doctors` tab for
that ID and keeps the name it answers with, so the next open goes straight to
the lectures, online or not.

- The ID is a single field of any length (3, 4, 6 digits, with letters or
  dashes); it is compared with the `Doctor ID` column without case.
- The camera button beside the field reads the QR code on the doctor's card and
  puts the number in the field.
- An ID that is not in the tab answers "Doctor ID not found".
- With no `Doctors` rows, no connection, or a Web App built from an older
  `Code.gs`, the app offers "Enter my name manually" and marks that identity as
  not verified in Settings.
- Settings -> Switch doctor removes the ID and the name from the device and
  opens the sign-in screen again. The lectures and the students stay.

## Screens
- Doctor sign-in: the Doctor ID, typed or scanned, once per device.
- Home: today's lectures and the last sheets.
- Live: start a lecture, check students in by typing the university ID or by
  scanning the QR code on the student card.
- Sheets: every lecture recorded on this device, with its attendance sheet.
- Settings: who is signed in (Switch doctor) and the Google Sheets link.
- Merge sheets (admin): import the .xlsx or .csv files other doctors send,
  merge them, and export one .xlsx.
- Sheets export as a real .xlsx file. The spreadsheet reader and writer is
  `xlsx.mini.min.js`, bundled in the folder, so it works offline.

## Cloud sync (Google Sheets, optional)
Sheets -> Settings. Paste the Web App URL of the Apps Script in `Code.gs`
and tap Connect. With no link saved the app behaves exactly as before: local
only, nothing sent.

With a link saved:
- The student list is pulled from the sheet each time the app opens. It
  replaces the students on this device. An empty answer never wipes them, and
  with no connection the stored list keeps working.
- Every check-in is posted to the sheet straight away: lecture, date, doctor,
  Doctor ID, student ID, name, status and time. While the `Doctors` tab has
  rows, the sheet refuses a check-in whose Doctor ID is not in it, and the app
  says so instead of retrying it forever.
- If the sheet cannot be reached, the check-in stays in a queue on the device
  and is retried by itself (on the next open, when the phone comes back
  online, and every 15 s to 5 min until it lands). The Live screen shows how
  many are waiting.
- The sheet keeps one row per student per lecture, so a retry never doubles a
  record.

The sheet's three tabs (the script creates them, headers included):

    Students    ID | Name | QR code
    Doctors     Doctor ID | Name
    Attendance  Timestamp | Lecture | Date | Doctor | Doctor ID | Student ID |
                Name | Status | Time | Key

Setup, once:
1. Create a Google Sheet. Extensions -> Apps Script, paste `Code.gs`, save.
2. Deploy -> New deployment -> Web app. Execute as: Me. Who has access: Anyone.
3. Copy the Web App URL (ends in `/exec`) and paste it in the app.
4. Fill the `Doctors` tab: one row per doctor, Doctor ID and Name.

A sheet made by an earlier version keeps its rows: the script adds the
`Doctor ID` column to the right of `Doctor` the first time it writes, and
leaves everything already in the sheet where it is.

## Start a new semester
Sheets -> Settings -> Start a new semester. It shows what is on the device,
offers "Download everything first" (one .xlsx with three sheets: Lectures,
Attendance and Students), then asks once more before deleting the lectures, the
check-ins, the students list and any waiting check-ins on this device. The
Cloud sync link, the university and the doctor's name stay, and nothing is
deleted from the Google Sheet.

## Student list
The students file the admin screen imports (.xlsx or .csv) has three columns:

    ID,Name,QR code
    20210105,Hana Mostafa Kamal,ST-9F3A-2021

The QR column is optional. When a card's QR holds the university ID, the scan
matches on that. When it holds some other code, the code goes in this column
and the scan matches on it instead.

## Files
`index.html`, `app.css`, `app.js`, `brand.config.js`, `Code.gs` (the Apps
Script for the optional Google Sheets link; it is not part of the site),
`jsQR.js` (the QR decoder, bundled locally), `manifest.json`, `sw.js`, icons, font,
`bue-logo.png` and `mark.svg` (the BUE profile), `sigmatrack-logo.png` (the
product logo).
All paths are relative, so the folder can be served from any subpath.

## Publish (GitHub Pages)
1. Create a repository and copy the contents of this folder into it
   (not the folder itself, so `index.html` sits at the root).
2. Settings -> Pages -> Source: Deploy from a branch -> `main` / root.
3. Open the published URL on a phone. Add to home screen to use it as an app.
