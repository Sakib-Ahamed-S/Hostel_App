# My Poshtell - Hostel Gate Pass Manager (standalone)

This is a standalone export of the Hostel Gate Pass Manager app's UI, rebuilt
to run OUTSIDE AWS Quick (any static web host, GitHub Pages, or wrapped as an
Android APK). The screens, layout, colors, and flows are identical to the
version published in Quick.

## IMPORTANT - what's different from the Quick-hosted version

The original app (as built and published inside AWS Quick) saved gate passes
through Quick's own "page storage" runtime, shared across every student who
opens the app there. That runtime only exists inside Quick's sandboxed frame.

This standalone build keeps the exact same screens and logic, but stores data
in the browser's `localStorage` instead (see `src/store.ts`). That means:

- It works fully on its own - no AWS Quick account, sign-in, or network calls
  needed.
- Gate pass data is saved PER DEVICE / PER BROWSER. A student's passes won't
  sync between their phone and laptop, and a warden won't see a shared list
  across students, the way the original Quick page-storage did.
- If you need shared/synced data across devices, you'll need to add your own
  backend (e.g. a small API + database) and swap it into `src/store.ts` -
  every other file is unaffected by that.

## Running it locally

Requires Node.js 18+.

```
npm install
npm run dev       # local dev server
npm run build     # production build -> dist/
npm run preview   # preview the production build
```

## Deploying to GitHub Pages

1. Create a new GitHub repository and push this folder's contents to it.
2. `npm run build` to produce `dist/`.
3. Easiest option: use the `gh-pages` package.
   ```
   npm install --save-dev gh-pages
   npx gh-pages -d dist
   ```
   Then enable GitHub Pages in the repo's Settings -> Pages, source:
   `gh-pages` branch.
4. Or use GitHub's official "Deploy static content to Pages" Action
   (Settings -> Pages -> Build and deployment -> GitHub Actions -> a
   suggested Node/Vite workflow will build `dist/` and publish it for you).
5. Your app will be live at `https://<username>.github.io/<repo-name>/`.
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
  theme.ts             - colors, shared styles, date/time formatting
  types.ts             - Student / GatePass TypeScript types
  store.ts             - data layer (localStorage-based in this build)
  components/
    SignIn.tsx         - sign-in screen (name, tower, room, bed, phone)
    Home.tsx            - home screen (greeting, quick actions, mess, announcements)
    Requests.tsx        - gate pass list with status filters
    NewRequest.tsx       - new gate pass request form
    PassDetail.tsx       - pass detail, status log, QR scan actions
    QrScanner.tsx         - camera-based QR scanner with manual fallback
    Profile.tsx           - student profile and sign out
    BottomNav.tsx          - bottom tab navigation
    Icons.tsx / Logo.tsx    - inline SVG icons and the app logo
```
