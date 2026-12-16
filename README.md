# SigmaTrack (offline)

A web app for lecture attendance. By default everything stays on the device:
the doctor's name, the lectures, the student list, the check-ins and the
imported doctor sheets are stored in the browser (localStorage), and nothing is
sent anywhere. Connecting a Google Sheets link on the Cloud sync screen is the
only thing that sends data, and it sends only the student list and check-ins.

## Where things live

`/` is the company page now, not the app. The app's own page moved to the
archive at `products/sigmadraft/index.html`, and each institution's
build keeps its own folder (`nursing/`, `nursing-student/`). The root page
carries no app: it clears the old service worker and the cached app shell from
a device that used the old address, then hands over to `company/`, so an old
link lands on the company page instead of a stale copy of the app.

## Identity
`brand.config.js` is the one file that says who the app is.

- `profiles`: one entry per university.
  - `name` and `short` (the short one goes in the browser tab title).
  - `logo`: a picture in this folder, shown in the home header. Leave `''` to
    show the short name as text instead.
  - `cover`: the shape down the left edge of the home screen. Leave `''` for
    none.
- `active`: the profile the app opens with. `sigma` is the default: the
  neutral SigmaTrack profile, no institution's name or logo.
- `canSwitch`: `true` lets that institution show the institutions list and
  switch to another one. In the hub build (the root `brand.config.js`) every
  institution it carries sets it, so a doctor who moves between them can move
  back. A faculty's own build uses its own config in `faculties/<id>/`, which
  leaves the flag out: no row in Settings, no institutions screen, and the
  route refuses to draw it, so that build opens on itself alone.
- `cloud`: a profile's own Google Sheets Web App, `{ exec: '...' }`. The
  identity screen switches between the institutions this build carries, and
  each one keeps its own records and its own sheet; a profile without `cloud`
  uses the build-wide one below.
- `lectureTypes`: numbered lectures, sections, labs and practicals. On, the
  start dialog asks for the type and the number and a number the lecturer has
  already recorded cannot be recorded twice. Off (the `sigma` profile), the
  lecture name is typed by hand.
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

## Sheet link
`brand.config.js` -> `cloud` holds the deployment a fresh install starts with:
`exec` (the Web App URL) and `key` (its App Key, optional). Both are empty in
the published SigmaTrack build; the sheets screen asks for a link until they
are filled. Anything written there is visible to anyone who opens the app.

## iPhone home screen
The app is added to the home screen on iOS with Safari's Share -> Add to Home
Screen, which reads the `apple-*` meta in `index.html`, not the manifest:

- `apple-touch-icon` points at `apple-touch-icon.png`, 180x180 and **opaque**.
  iOS fills transparent pixels with black, so a transparent icon shows as a
  black square. A faculty that ships its own `assets/icon-192.png`,
  `assets/icon-512.png` and `assets/apple-touch-icon.png` gets those instead of
  its badge.
- `apple-mobile-web-app-capable` makes it open without Safari's chrome, and
  `apple-mobile-web-app-title` is the label under the icon.
- `format-detection: telephone=no` stops iOS turning long numbers such as
  student IDs into blue phone links.
- Form fields keep a 16px floor: Safari zooms the whole page when a smaller
  field takes focus. `touch-action: manipulation` takes the double-tap zoom off
  the controls, and `overscroll-behavior-y: none` stops the rubber-band bounce.
- Every scrolling screen pads its bottom by `env(safe-area-inset-bottom)` so the
  last row clears the home indicator.

A new icon only shows up after the app is removed from the home screen and
added again; iOS keeps the old one otherwise.

## Android
The manifest carries `id` so the installed app keeps its identity if
`start_url` ever moves, and `categories` for the store listing. `display:
standalone` with `display_override: [standalone, minimal-ui]` is what Chrome
uses for the install prompt, and the maskable icon is the one an adaptive
launcher draws: its artwork stays inside the 80% safe circle, so a circular
mask never clips it. `interactive-widget=resizes-content` in the viewport makes
Chrome shrink the layout when the keyboard opens, so the start sheet stays
above it. The theme colour follows the app's theme, which colours Chrome's
toolbar; the system navigation bar is outside the page's control.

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
- With the `Require Doctor ID` switch on (the default), there is no other way
  in: an empty `Doctors` tab, no connection or an older `Code.gs` all say what
  is missing instead of letting the doctor type a name.
- With the switch off, the app offers "Enter my name manually" and marks that
  identity as not verified in Settings. That is the admin escape hatch.
- Settings -> Switch doctor removes the ID and the name from the device and
  opens the sign-in screen again. The lectures and the students stay.

## The App Key
A Web App deployed as "Anyone" answers anybody who has the link, and a Doctor
ID is printed on the doctor's card, so neither one is a secret. The script
therefore keeps one random 32-character **App Key** and refuses every request
that does not carry it:

    {ok:false, code:"BAD_KEY", status:401,
     error:"The App Key is wrong or was changed. Ask your admin for the new one."}

Only `ping` answers without a key. The key lives in the `Settings` tab (row
`AppKey`) and in the script properties, so deleting the row does not lock
everyone out; whichever copy exists is used and the other is rewritten.
Apps Script always answers a Web App with HTTP 200, so the refusal travels in
the JSON body (with `status: 401` inside it); the app reads the body, not the
status code.

The Connection screen is reachable from every role, all the time: a row on the
Attendance sheets screen next to University identity, a link on the sign-in
screen, and a button in Settings. A phone that cannot reach the sheet cannot
know its role, so the way back in is never hidden behind one. While the phone
is not connected, the sheets screen also shows a banner at the top
(Not connected to Google Sheets) with a Connect button.

On the phone the key is typed once on the Connection screen, next to the Web
App link, and stored with it. Every request carries it. If the sheet refuses
the key the app says so on whatever screen it was on, with a button to the
Connection screen, and keeps every lecture and check-in already on the device.

An Admin sees the key in Settings, with Copy and Regenerate. Regenerate asks
twice and replaces the key in the sheet and on that phone first, so the admin
keeps working; every other phone is refused until the new key is typed in.
The key is never part of any other answer, and no answer returns it to a
doctor who is not an Admin.

## Roles
The `Role` cell in the `Doctors` tab decides what a doctor may do:

| Role | May do |
| --- | --- |
| `Admin` | everything: Settings, the team and its roles, reports, merging, export |
| `Supervisor` | reads attendance and reports, exports, merges another doctor's sheet; no Settings, no role changes |
| `Doctor` | records attendance for their own lectures only |

An empty `Role` cell counts as `Doctor`. A tab made with the older `Is Admin`
column still works: on the first read the script renames that column to `Role`
where it stands and turns TRUE into `Admin`, FALSE into `Doctor`. Rows that
already carry a role are left alone.

Only an `Admin` gets the Settings row and the screen; the route refuses to open
for anyone else. Settings holds a **Team** section: every doctor in the tab with
their role, and a role change writes straight to the `Role` cell. The script
checks the role on every call, so a request that skips the app is refused too:

    action=doctors      Admin only          "Only an Admin can see the team"
    action=role         Admin only          "Only an Admin can change a role"
    action=settings     Admin only          "Only an Admin can change settings"
    action=attendance   Admin or Supervisor "Reports need an Admin or a Supervisor"

The last Admin cannot demote themselves from the app or by a direct call
(`LAST_ADMIN`); give another doctor Admin first. With no admin row the app
still works and the Attendance sheets screen says an admin has to be set. A
change in the tab lands on the doctor's next open: the app re-reads the row and
adds or removes the Settings row.

## Screens
- Doctor sign-in: the Doctor ID, typed or scanned, once per device.
- Home: today's lectures and the last sheets.
- Live: start a lecture, check students in by typing the university ID or by
  scanning the QR code on the student card.
- Sheets: every lecture recorded on this device, with its attendance sheet.
- Settings (Admin only): who is signed in (Switch doctor), the `Require
  Doctor ID` switch, the Team and its roles, and the Google Sheets link.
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
    Doctors     Doctor ID | Name | Role     (Admin | Supervisor | Doctor)
    Settings    Setting | Value     (Require Doctor ID | ON, AppKey | 32 characters)
    Attendance  Timestamp | Lecture | Date | Doctor | Doctor ID | Student ID |
                Name | Status | Time | Key

Setup, once:
1. Create a Google Sheet. Extensions -> Apps Script, paste `Code.gs`, save.
2. Deploy -> New deployment -> Web app. Execute as: Me. Who has access: Anyone.
3. Copy the Web App URL (ends in `/exec`) and paste it in the app.
4. Fill the `Doctors` tab: one row per doctor, Doctor ID, Name and Role
   (`Admin` for the doctor who manages the settings and the team).
5. Leave the `Settings` tab alone: the script fills `Require Doctor ID | ON`
   and the `AppKey` row itself. Read the App Key from the app (Settings, App
   key) and give it to each doctor once.

`Require Doctor ID` is the one setting that is not stored on the phone: it
lives in the `Settings` tab and every device reads it there, so switching it
off on one phone switches it off everywhere. It is ON unless the tab says
otherwise, and while it is ON the script refuses any check-in that carries no
Doctor ID, so the rule holds even for a caller that skips the app.

A sheet made by an earlier version keeps its rows: the script adds the
`Doctor ID` column to the right of `Doctor` the first time it writes, and
leaves everything already in the sheet where it is. An old `Is Admin` column
becomes `Role` in place, so no column is added and nothing shifts.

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

## The student page, with no network
`nursing-student/` carries the institution's student page and the doctor's
registration screen. The student page is the one page a student opens on his
own phone, and it keeps working when the hall has no signal:

- A tap of «أنا هنا» is written on the phone at the moment it is taken, with
  the phone's place at that moment. With no connection it waits in the phone's
  own queue and goes up by itself when the signal returns: on the next open, on
  the browser's online event, when the page is shown again, and on a slow beat
  that widens the gap after a failure (5 s, 10 s, 20 s, 40 s, 60 s).
- The server judges the tap by the tap, never by the arrival: the window is the
  one the tap names, measured against the tap time, and a tap taken after the
  window closed is outside it however much later it lands. The distance is
  measured from the place recorded with the tap.
- A phone that gives no place still registers: the tap is kept, marked, and it
  waits for the doctor to look at it. It is never counted present on its own.
- One student per lecture: a second tap in the same window is the same
  registration and is not queued or written twice, and one phone cannot register
  two students in one lecture.
- The page shows a saved tap as a registration that is done, with the upload
  still to come, and one button to try the upload now. It never shows an error
  for a tap that is only waiting for a network.
- The lecture list is the last one the server gave, kept with the server's own
  clock, so the countdown is right with no network. A list older than half a day
  is not used.

## Files
`app.css`, `app.js`, `brand.config.js`, `Code.gs` (the Apps
Script for the optional Google Sheets link; it is not part of the site),
`jsQR.js` (the QR decoder, bundled locally), `manifest.json`, `sw.js`, icons, font,
`sigmatrack-logo.png` (the product logo). No institution's name or crest is in
this repository: a build that runs for one fills its own identity into its own
config, and every mark here is SigmaTrack's.

`index.html` at the root is the hand-over page described above, not the app.
The app's page is `products/sigmadraft/index.html`: it keeps the old
page word for word, and reads this folder's engine (`app.js`, `app.css`,
`i18n.js`, `brand.config.js`) through `<base href="../../">`, so the engine
stays where the institution builds expect it. `tools/build-faculties.mjs`
builds each institution's folder from those shared files.

All paths are relative, so the folder can be served from any subpath.

## Publish (GitHub Pages)
1. Create a repository and copy the contents of this folder into it
   (not the folder itself, so `index.html` sits at the root).
2. Settings -> Pages -> Source: Deploy from a branch -> `main` / root.
3. Open the published URL on a phone. Add to home screen to use it as an app.
