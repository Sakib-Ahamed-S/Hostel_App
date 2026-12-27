# My Poshtell — Hostel Gate Pass Manager

Hostel management and gate pass web/mobile app synced across all devices in real time using **Supabase**.

## Download Android App
- **[Download Latest Android APK (GitHub Releases)](https://github.com/Sakib-Ahamed-S/Hostel_App/releases/latest)**
- After downloading on your Android phone, tap the `.apk` file to install (allow **Install unknown apps** if prompted).
- All `v1.x` releases are signed with the same release key, so new versions upgrade cleanly in place.

## Live Web App & iPhone (PWA)
- **Live Site (GitHub Pages):** [https://sakib-ahamed-s.github.io/Hostel_App/](https://sakib-ahamed-s.github.io/Hostel_App/)
- **iPhone Installation (free, no App Store needed):** Open the live app in **Safari** → tap **Share** → **Add to Home Screen** → **Add**. It installs with the custom **My Poshtell** icon and runs full-screen with safe-area support for the notch / Dynamic Island.
- **Native iOS Xcode Project:** Available in `hostel-gate-pass-manager/ios/` (requires macOS + Xcode + Apple Developer account to compile/sign a `.ipa`).

## Key Features
- **Student app:** Sign in, Home dashboard, Requests (Gate Passes, Complaints, Visitors), New request, Pass detail with live log, Camera QR scanner (check-out / check-in), Laundry quota & QR, Payments/Fees, Profile & KYC, Settings, Mess Menu, and Legal policies.
- **Gate pass approval workflow:** New student passes start as **`Pending`** until approved by the warden/admin. Admins can also enable **Auto-approve** individually for chosen student profiles so their passes are approved immediately without manual review. Only the admin panel can **Approve**, **Cancel**, or **Delete** passes.
- **Admin panel:** Live search & `Pending` filter chips, Approve / Cancel / Delete gate passes, create student logins (with student photo upload), edit student ID details (tower, room, bed, name, username, photo), toggle per-student Auto-approve, reset student passwords, delete student IDs, manage Hostel/Mess fees, and push mandatory/optional Android **App Updates** popups.
- **Real-time sync:** Powered by Supabase PostgreSQL + Realtime across phones, tablets, and laptops.

## Backend & Security (Supabase)
- **Database schema:** [`hostel-gate-pass-manager/supabase/schema.sql`](hostel-gate-pass-manager/supabase/schema.sql)
- **Admin pass actions migration:** [`hostel-gate-pass-manager/supabase/update_admin_pass_actions.sql`](hostel-gate-pass-manager/supabase/update_admin_pass_actions.sql)
- **Per-student auto-approve migration:** [`hostel-gate-pass-manager/supabase/add_auto_approve.sql`](hostel-gate-pass-manager/supabase/add_auto_approve.sql)
- **Admin delete student ID migration:** [`hostel-gate-pass-manager/supabase/add_admin_delete_student.sql`](hostel-gate-pass-manager/supabase/add_admin_delete_student.sql)
- **Mandatory/optional app update popup migration:** [`hostel-gate-pass-manager/supabase/add_app_config.sql`](hostel-gate-pass-manager/supabase/add_app_config.sql)
- Passwords are hashed server-side with **bcrypt** (`pgcrypto`) inside private RLS-locked tables and are never exposed to the client.
- Admin actions (`create/edit/delete student ID`, `toggle auto-approve`, `reset password`, `save fees`, `approve/cancel/delete pass`, `app update settings`) require a short-lived server-side admin session token.

## Local Development
```bash
cd hostel-gate-pass-manager
cp .env.example .env
# Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env
npm install
npm run dev
```

For full project details, Android/iOS build instructions, and file structure, see [`hostel-gate-pass-manager/README.md`](hostel-gate-pass-manager/README.md).
