export function readPhotoAsDataUrl(file: File, maxDim = 512, quality = 0.8): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Could not read the selected image.'));
        reader.onload = () => {
            const raw = typeof reader.result === 'string' ? reader.result : '';
            if (!raw) {
                reject(new Error('Could not read the selected image.'));
                return;
            }
            const img = new Image();
            img.onerror = () => resolve(raw);
            img.onload = () => {
                try {
                    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                    const w = Math.max(1, Math.round(img.width * scale));
                    const h = Math.max(1, Math.round(img.height * scale));
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        resolve(raw);
                        return;
                    }
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                } catch {
                    resolve(raw);
                }
            };
            img.src = raw;
        };
        reader.readAsDataURL(file);
    });
}
