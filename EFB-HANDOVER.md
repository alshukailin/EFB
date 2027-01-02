# EFB project handover

Rebuilt on 26 December 2026 from the code and commit history of `alshukailin/EFB`, after the original chat was deleted.
Repo state: `main` at commit `fc034c0`, app version 4.3 (build 34), 25 December 2026.

Everything here comes from the repo. Section 9 lists what the repo cannot show.

## 1. What it is

An offline library app for iPad, for the Royal Flight Oman C-130J fleet. It stores and opens HTML programs, PDFs and pictures. There are two editions:

| Edition | Page | Fleet list |
|---|---|---|
| EFB Pilots | `pilots.html` | `fleet-pilots.json` |
| EFB ACMs | `acm.html` | `fleet-acm.json` |

There is no server. Files a crew member adds stay on that iPad.

## 2. Files

| File | Purpose |
|---|---|
| `acm.html`, `pilots.html` | The whole app. The two differ only in title, heading, icon and the `APP` value (`'acm'` or `'pilots'`) |
| `sw.js` | Offline support. Also serves saved programs and adds a small script to each one |
| `pdf.html` | The PDF viewer |
| `pdfjs/` | Mozilla PDF.js library, kept for offline use and converted for iPadOS 15 |
| `tools/pdfjs-ipados15/` | Repeats that conversion. Needed only when PDF.js is replaced by a newer one |
| `fleet-*.json` | Published program versions: names, versions, dates, Required marks and notes |
| `crest.png`, `icon-*.png` | Crest and app icons |

## 3. Rules to keep when changing it

1. Make every app change in both `acm.html` and `pilots.html`.
2. For each release, update `BUILD` in both pages: `n` goes up by 1 every time, or iPads will not offer the update. `v` is the version the crew see: a point for a small fix (4.3 to 4.4), a new number for a big change (5.0). Update `date` too.
3. Never change the crew's program or PDF files. Saved programs are stored as they are; the extra script is added only when they are opened.
4. If a file needed offline is added, add it to the list in `sw.js`. `CACHE` is currently `html-viewer-9`.
5. Do not rename the database `html-viewer-library` or the `efb:` and `~efb` storage names. Data already on the iPads depends on them.
6. iPadOS 15 is the oldest version in the fleet, so the app and its PDF viewer must work on it. PDF.js files straight from Mozilla do not: run `tools/pdfjs-ipados15/build.js` on them first.
7. Dates on screen are short: `18 DEC 26`.

## 4. Features

**Library**
- Add files, folders, ZIPs, photos and camera pictures.
- Main folders (Programs and Documents by default) with Arrange Folders. A main folder holds folders, not files. The main folder is chosen when files are added.
- Select mode has Move (one or more items). A program and a file it refers to by name are not moved apart.
- Only added main folders can be renamed (Manage > Edit). Folders and single items have no rename, by the owner's decision: versions, dates and publishing go by their names. There is no add button in the left bar's headings either; the Files and Folder buttons ask for the main folder. `titles` in a record holds program names from folders renamed in 4.7; keep reading it.
- Favourites, Recent, list or tile view, sorting, and select mode.
- Versions, Change or Rev numbers and dates are read from file names.
- A newer copy replaces the older one in every folder that holds it. An older copy brings a warning first.
- If a program comes back in a folder with another name, the entries it saved follow it.

**Viewer**
- A row of tabs over every open document, with a menu (Reload, Save Form, Add to Flight, Back to Library). The movable menu button was removed in 5.5.
- PDF tools: search, contents, bookmarks, go to page, highlight, underline and night reading. PDFs open dimmed when the app is dark.
- Each program folder has its own private saved data.

**Saved Forms**
- When a program makes a PDF, a bar offers Save to EFB. The PDF goes in that program's Saved Forms sub-folder.

**Currency card**
- Read from an HTML card file containing a `currency-data` block, and kept only on that iPad.
- Shows Current, Due soon and Expired, plus CLEAR TO FLY or NOT CLEAR TO FLY. The latter appears when an item marked `nogo` has expired, or has no readable date.
- Dates can be edited in the app.

**Fleet versions**
- At launch, each iPad compares its library with the published list and shows Required, Update or Missing.
- The last list is kept, so alerts also work offline.
- The icon badge counts waiting updates plus expired currency items. It only changes while the app is open.

**Navigation data (AIRAC)**
- The app shows no AIRAC alert of its own. It was removed on purpose in version 20: the Route Briefing Guide program gives that warning itself.

**Manage and Settings**
- Manage has three tabs: Versions, Edit and Storage (backup and restore).
- Settings: light or dark look, four colours (Maroon, Navy, Charcoal, Dusk Flight), text size, start screen, Focus View, Lock Library, backup reminder and icon notifications.
- A backup file can only be restored in the same edition that made it.

## 5. Publishing a new fleet list

1. On the owner's iPad, open Manage > Versions > Publish Versions and enter the owner PIN.
2. Tick Required and add notes where needed.
3. Tap Copy list or Save as file.
4. Give the result to Claude in a chat, to be saved as `fleet-pilots.json` or `fleet-acm.json` on `main`.

Step 4 used a chat, so a new chat now has to take over that role. A new version of a program starts with no Required mark and no notes. The Checklist program and its folder are shared by both editions. From app version 5.1 the newer entry counts in both apps (for the same version, the list published last), so publishing it in one list is enough. To take a Checklist version back, change it in both lists.

A file with no version or date in its name is published with a fingerprint (`sum`), so a different copy shows as Update. This starts for each edition once its list has been published from version 4.5 or later.

## 6. Published programs

**Pilots**

| Program | Version | Date |
|---|---|---|
| Cabin Pressurization Calculator | 1.0 | 17 DEC 26 |
| ORF130J-1CL-1 Checklist Viewer (shared, Required) | 1.1 | 27 DEC 26 |
| ORF130J-1CL-1 User Guide, PDF (shared, Required) | 1.1 | 27 DEC 26 |
| ORF130J-1CL-1-1 Pilot Fanfold Checklist (Required, pilots only) | 1.3 | 27 DEC 26 |
| NavLog Editor | 4.12 | 14 DEC 26 |
| OPC Form 004 | 1.0 | 18 DEC 26 |
| Overseas Flights Log | 1.0 | 22 DEC 26 |
| PIC Planning Requirements | 1.0 | 22 DEC 26 |
| Route Briefing Guide (Required) | 1.4 | 24 DEC 26 |
| SIM Training Profiles | 1.1 | 24 DEC 26 |

The report forms, manuals, airstrips and Royal Flight documents are listed too; see `fleet-pilots.json`.

Listed without a version: OPC FORM 004 (PDF), RBG Form (PDF), OPS720 SOP, ORF130J-1CL-1 Viewer.

**ACMs**

| Program | Version | Date |
|---|---|---|
| ACM Pre and Post Flight Brief Form 055 | 1.0 | 22 DEC 26 |
| ACM OPC Form 710 | 1.0 | 21 DEC 26 |
| ORF130J-1CL-1 Checklist Viewer (shared, Required) | 1.1 | 27 DEC 26 |
| ORF130J-1CL-1 User Guide, PDF (shared, Required) | 1.1 | 27 DEC 26 |
| Flight Message | 1.0 | 21 DEC 26 |
| Fuel Manager | 1.4.2 | 13 DEC 26 |
| Operations Return Form 012 | 1.0 | 21 DEC 26 |
| Role Configurations (Required) | 1.2 | 23 DEC 26 |

Listed without a version: ACM PRE-DEPARTURE BRIEF (PDF), OPS RETURN (PDF).

## 7. History

| App version | Date | Main change |
|---|---|---|
| First uploads | 22-23 Dec | Library, sidebar, movable menu button; sharing removed |
| 12 | 24 Dec | Settings, backup, update notice, old-iPad support, private storage per program |
| 13-15 | 24 Dec | Pictures; clearer options; built-in PDF viewer |
| 16 | 24 Dec | Navigation data alert (pull request 1, merged; removed in 20) |
| 17-19 | 24 Dec | Full-screen fix; Saved Forms |
| 20-23 | 25 Dec | Fleet versions and Publish Versions |
| 24-27 | 25 Dec | Dusk Flight theme, currency card, icon badge |
| 2.0 | 25 Dec | New version numbering |
| 2.1 | 25 Dec | Newer copy replaces the older one everywhere |
| 3.0 | 25 Dec | PDF tools bar |
| 4.0 | 25 Dec | Main folders and Arrange Folders |
| 4.1 | 25 Dec | Change, Rev and month-year dates read from names |
| 4.2 | 25 Dec | Only the Checklist program and its folder are shared |
| 4.3 | 25 Dec | Manage in three tabs; new Favourite and Remove bar |
| 4.4 | 26 Dec | Audit fixes: no-go items without a date, forms of the same size, Required alerts kept when a list fails to load, Saved Forms kept on restore |
| 4.5 | 26 Dec | PDFs work on iPadOS 15; marks and bookmarks follow a new copy of a PDF; safer app updates; older-copy warning; files with no version compared by fingerprint |
| 4.6 | 26 Dec | Adding files also asks for the main folder; an empty main folder has an Add Files button |
| 4.7 | 26 Dec | Folder and ZIP ask for a name and main folder; + on every main folder; folders and main folders can be renamed |
| 4.8 | 26 Dec | Items can be moved from select mode; + buttons and folder renaming removed again; Manage lists fit their words |
| 4.9 | 27 Dec | The app starts below the iPad's clock bar (plain strip, for the iPadOS 26 blur); the screen is filled to the bottom |
| 5.0 | 27 Dec | The page lies in the document instead of being pinned, so iPadOS 26 paints it to the bottom; the Pilot Fanfold Checklist is no longer shared with the ACM app |
| 5.1 | 27 Dec | For the shared Checklist, the newer entry of the two fleet lists counts in both apps |
| 5.2 | 27 Dec | A Missing row names a similar document on the iPad; month-only dates in the Latest column |
| 5.3 | 27 Dec | PDF search: words in hidden text are left out, boxes sit on the word, closing clears it, recent searches |
| 5.4 | 31 Dec | Pilots app: Task Pack (documents of one task as large buttons) and tabs that keep them open while reading. Both apps: large icons show the first page of a PDF and the picture itself |
| 5.5 | 1 Jan | Task Pack and tabs in the ACM app too. Documents outside the pack also get a tab, right of the pack's, with a touch of gold on top and an x to close it |
| 5.6 | 2 Jan | Task Pack is now called Flight |

### Flight page and tabs (5.4; called Task Pack until 5.6, and `pack` in the code)

- In both apps. The usual four of each app are in `START`, by the same names as in its fleet list.
- The pack is kept in `prefs.pack` (`name`, `items`), so it is part of a backup. Items are found by name and kind.
- Documents outside the pack are listed in `extras` (not stored: they are gone when the app closes, or with New Flight).
- Open tabs are iframes that stay in `#frame`. At most 3 PDFs or pictures and about 6 programs stay open; a checklist is never closed to save memory. A PDF that waits gives back its drawn pages (`efbShow` message to `pdf.html`).
- First-page pictures are kept in `files` under `~thumb/<app>/`. They are not part of a backup and are made again when missing.

## 8. Condition and points to decide

- All work on GitHub is merged. The only other branch, `claude/new-session-st2v5g`, has nothing that `main` lacks.
- The scripts in both app pages and `sw.js` have no syntax errors. The app was not run on an iPad for this review.
- No TODO notes were found in the app or PDF viewer pages.
- **The repo is public.** Anyone can read the code, the organisation name, and the program and form names.

## 9. What the repo cannot show

- Requests made in the deleted chat that were not finished or pushed.
- Reasons behind decisions, beyond the commit notes.
- Files uploaded only to that chat.
- Test results from real iPads.

**To fill in from memory:**
- Next features wanted:
- Known problems:
- Design preferences:
