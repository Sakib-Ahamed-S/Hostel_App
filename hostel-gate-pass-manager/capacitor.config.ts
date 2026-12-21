import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.myposhtell.gatepass',
    appName: 'My Poshtell',
    webDir: 'dist',
    server: {
        // HTTPS scheme is required inside Android WebView for getUserMedia camera access (QR scanner)
        androidScheme: 'https',
    },
};

export default config;
