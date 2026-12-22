import React, { useEffect, useRef, useState } from 'react';
import { C } from '../theme';
import { IconBack } from './Icons';

type Props = {
    direction: 'out' | 'in';
    onScanned: () => void;
    onClose: () => void;
};

type CamState = 'starting' | 'scanning' | 'unavailable';

export const QrScanner = ({ direction, onScanned, onClose }: Props) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [cam, setCam] = useState<CamState>('starting');
    const [note, setNote] = useState('');
    const doneRef = useRef(false);

    useEffect(() => {
        let stream: MediaStream | null = null;
        let timer: number | undefined;
        let cancelled = false;

        const finish = () => {
            if (doneRef.current) return;
            doneRef.current = true;
            onScanned();
        };

        const start = async () => {
            try {
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    throw new Error('Camera is not available in this view.');
                }
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
                if (cancelled) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }
                const v = videoRef.current;
                if (v) {
                    v.srcObject = stream;
                    await v.play();
                }
                setCam('scanning');

                const Detector = (window as any).BarcodeDetector;
                if (!Detector) {
                    setNote('This browser cannot read QR codes automatically. Point the camera at the gate code, then tap Confirm scan.');
                    return;
                }
                const detector = new Detector({ formats: ['qr_code'] });
                timer = window.setInterval(async () => {
                    const el = videoRef.current;
                    if (!el || el.readyState < 2 || doneRef.current) return;
                    try {
                        const found = await detector.detect(el);
                        if (found && found.length > 0) finish();
                    } catch {
                        /* keep trying on the next frame */
                    }
                }, 300);
            } catch (e) {
                setCam('unavailable');
                setNote(e instanceof Error && e.message ? e.message : 'The camera could not be opened.');
            }
        };

        start();

        return () => {
            cancelled = true;
            if (timer) window.clearInterval(timer);
            if (stream) stream.getTracks().forEach((t) => t.stop());
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const confirm = () => {
        if (doneRef.current) return;
        doneRef.current = true;
        onScanned();
    };

    const heading = direction === 'out' ? 'Scan gate QR to go out' : 'Scan gate QR to come in';

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 20, background: '#0f1117', display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', color: '#fff', paddingTop: 'env(safe-area-inset-top, 0px)', paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 16px' }}>
                    <button aria-label="Close scanner" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', padding: 6, minWidth: 44, minHeight: 44, touchAction: 'manipulation' }}>
                        <IconBack size={26} color="#fff" />
                    </button>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>{heading}</div>
                </div>

                <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <video ref={videoRef} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: cam === 'unavailable' ? 'none' : 'block' }} />
                    {cam !== 'unavailable' && (
                        <div aria-hidden="true" style={{ position: 'absolute', width: 240, height: 240, border: '3px solid #f26b21', borderRadius: 24, boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)' }} />
                    )}
                    {cam === 'starting' && <div style={{ position: 'absolute', color: '#d8dae6' }}>Opening camera...</div>}
                    {cam === 'unavailable' && (
                        <div style={{ padding: 24, textAlign: 'center', color: '#d8dae6' }}>
                            <p style={{ fontSize: 17, margin: '0 0 8px', color: '#fff' }}>Camera not available</p>
                            <p style={{ margin: 0, fontSize: 14 }}>{note}</p>
                        </div>
                    )}
                </div>

                <div style={{ padding: 16, display: 'grid', gap: 10 }}>
                    <p style={{ margin: 0, textAlign: 'center', color: '#d8dae6', fontSize: 14 }}>
                        {cam === 'scanning' && !note ? 'Hold the gate QR code inside the frame. Any QR code works.' : note || 'Point the camera at the QR code at the gate.'}
                    </p>
                    {(cam === 'unavailable' || note) && (
                        <button
                            onClick={confirm}
                            style={{ height: 48, borderRadius: 999, border: 'none', background: C.orangeBtn, color: '#fff', fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', touchAction: 'manipulation' }}
                        >
                            Confirm scan
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        style={{ height: 48, borderRadius: 999, border: '1.5px solid #5f6372', background: 'transparent', color: '#fff', fontSize: 15, cursor: 'pointer', fontFamily: 'inherit', touchAction: 'manipulation' }}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};
