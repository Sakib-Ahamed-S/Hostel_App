import { Capacitor } from '@capacitor/core';

// Keep in sync with android/app/build.gradle (versionCode / versionName)
export const APP_VERSION_CODE = 6;
export const APP_VERSION_NAME = '1.1.4';

// Web / iPhone PWA deployments auto-update on reload, so mandatory APK
// update popups only apply inside native Capacitor app builds.
export function isNativeMobileApp(): boolean {
    try {
        return Capacitor.isNativePlatform();
    } catch {
        return false;
    }
}
