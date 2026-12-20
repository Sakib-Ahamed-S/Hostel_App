# My Poshtell - Hostel Gate Pass Manager (standalone, v2)

This is an updated standalone export of the app, matching everything built in
the Quick-hosted version as of this export: admin panel, student login
accounts, gate passes, complaints, visitor passes, laundry (with a QR code
and quota tracking), payments/fees, the student profile with editable KYC
fields, hostel policies, the mess menu, and settings.

## Updating your existing GitHub repository

You already pushed an earlier, simpler version of this app. To bring your
repo up to date with everything built since then:

1. In your local clone of the repo, delete the old `src/` folder entirely
   (the file layout changed - several new files were added and `store.ts`
   was restructured) and replace it with the `src/` folder from this zip.
2. Copy over `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`,
   `public/manifest.webmanifest` and `.gitignore` as well, overwriting the
   old ones - the version number and a few build settings changed.
3. Run `npm install` again (no new dependencies were added, but it's safe to
   re-run) and `npm run build` to confirm it compiles.
4. Commit and push:
   ```
   git add -A
   git commit -m "Update to v2: admin panel, complaints, visitor passes, laundry, fees"
   git push
   ```
5. If you deploy via `gh-pages` or a GitHub Actions workflow (as described
   below), the live site updates automatically on the next deploy/push.

## IMPORTANT - what's different from the Quick-hosted version

The original app (built inside AWS Quick) saves everything through Quick's
own "page storage" runtime, shared across every student and the admin panel.
That runtime only exists inside Quick's sandboxed frame.

This standalone build keeps the exact same screens and logic, but stores
data in the browser's `localStorage` instead (see `src/store.ts`). That means:

- It works fully on its own - no AWS Quick account or network calls needed.
- Data (student accounts, gate passes, complaints, visitor passes, payments,
  laundry requests) is saved PER DEVICE / PER BROWSER. A student's data on
  their phone will not be visible on the admin's laptop, unlike the
  Quick-hosted version where storage is shared.
- The admin panel still works - it reads the SAME localStorage tables - but
  only sees students, passes, and fees created in that same browser. If you
  need real shared data across devices, you'll need your own backend and to
  swap the implementations in `src/store.ts`; every other file is unaffected
  by that change.
- The admin username/password (`SOE-HOSTEL` / `Rockers@1975`, visible in
  `src/store.ts`) and student logins are checked entirely in this
  client-side code. Anyone who opens browser dev tools can read them. This
  is a soft gate against casual visitors, not real security.

## First run

No student accounts exist until the admin creates one. On first load this
build seeds one demo account so you have something to sign in with right
away:
- Username: `demo`
- Password: `demo123`

To reach the admin panel, type `admin` as BOTH the username and password on
the sign-in screen, then sign in with the real admin credentials above.

## Running it locally

Requires Node.js 18+.

```
npm install
npm run dev       # local dev server
npm run build     # production build -> dist/
npm run preview   # preview the production build
```

## Deploying to GitHub Pages

1. `npm run build` to produce `dist/`.
2. Easiest option: use the `gh-pages` package.
   ```
   npm install --save-dev gh-pages
   npx gh-pages -d dist
   ```
   Then enable GitHub Pages in the repo's Settings -> Pages, source:
   `gh-pages` branch.
3. Or use GitHub's official "Deploy static content to Pages" Action
   (Settings -> Pages -> Build and deployment -> GitHub Actions -> a
   suggested Node/Vite workflow will build `dist/` and publish it for you).
4. Your app will be live at `https://<username>.github.io/<repo-name>/`.
   The `base: './'` setting in `vite.config.ts` makes the build work from
   that kind of sub-path URL.

## Packaging as an Android APK (Capacitor)

Requires Node.js, Android Studio, and a JDK.

```
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "My Poshtell" com.yourcollege.gatepass --web-dir=dist
npx cap add android
npx cap sync
npx cap open android
```

In Android Studio: Build -> Build Bundle(s) / APK(s) -> Build APK(s) for a
test build, or Build -> Generate Signed Bundle / APK for a signed release
(you'll create and must keep a keystore file safe for future updates).

Notes for the APK build:
- The QR scanner needs the device camera. Capacitor's WebView exposes
  `navigator.mediaDevices.getUserMedia` on recent Android/WebView versions,
  but you may need to add the `CAMERA` permission in
  `android/app/src/main/AndroidManifest.xml`:
  `<uses-permission android:name="android.permission.CAMERA" />`
- If the camera API isn't available in the WebView, the app's built-in
  "Confirm scan" fallback button still lets check-out/check-in work without
  an automatic scan.

## Project structure

```
src/
  App.tsx              - top-level screen routing and state
  theme.ts             - colors, shared styles, date/time/tower/bed formatting
  types.ts             - all data types (Student, GatePass, Complaint, VisitorPass, PaymentTxn, LaundryRequest, SimpleRequest)
  store.ts             - data layer (localStorage-based), admin credentials
  utils/downloadFile.ts - browser download helper (replaces Quick's runtime helper)
  components/
    SignIn.tsx           - student sign-in (username/password issued by admin)
    AdminLogin.tsx        - admin master login
    AdminPanel.tsx         - admin: gate passes, student logins, fees
    Home.tsx                - home screen (greeting, quick actions, mess, announcements)
    Requests.tsx             - 3-tab Gate Pass / Complaints / Visitors screen
    NewRequest.tsx            - new gate pass form
    NewComplaint.tsx           - new complaint form
    VisitorPassForm.tsx         - new visitor pass form
    PassDetail.tsx                - pass detail, status log, QR scan actions
    QrScanner.tsx                  - camera-based QR scanner with manual fallback
    QrPattern.tsx                   - decorative QR code graphic (laundry)
    Laundry.tsx                      - laundry QR, quota, usage history
    Payments.tsx                      - payments / fees summary and history
    Profile.tsx                        - student profile, KYC detail modals
    Settings.tsx                        - notifications toggle, change password
    Legal.tsx                            - hostel policies list and detail
    MessMenu.tsx                          - full 7-day mess menu
    BottomNav.tsx                          - bottom tab navigation
    Icons.tsx / Logo.tsx                    - inline SVG icons and the app logo
```
