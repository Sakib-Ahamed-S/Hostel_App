import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.myposhtell.gatepass',
    appName: 'My Poshtell',
    webDir: 'dist',
    server: {
        // HTTPS scheme is required inside mobile WebViews for getUserMedia camera access (QR scanner)
        androidScheme: 'https',
    },
    ios: {
        // CSS env(safe-area-inset-*) handles iPhone notch, Dynamic Island, and Home indicator directly
        contentInset: 'never',
    },
};

export default config;
