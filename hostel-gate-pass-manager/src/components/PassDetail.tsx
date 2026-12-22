import React, { useState } from 'react';
import { GatePass } from '../types';
import { C, S, logStamp, longDate, timeOnly } from '../theme';
import { IconBack, IconCheck, IconClock, IconHistory, IconQr } from './Icons';
import { QrScanner } from './QrScanner';

type Props = {
    pass: GatePass;
    onBack: () => void;
    onUpdate: (p: GatePass) => Promise<void>;
};

const Dot = ({ done }: { done: boolean }) =>
    done ? (
        <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: '#3fa564', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
            <IconCheck size={16} color="#fff" />
        </span>
    ) : (
        <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid #5f6372', boxSizing: 'border-box', flex: '0 0 auto' }} />
    );

export const PassDetail = ({ pass, onBack, onUpdate }: Props) => {
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    const [scanning, setScanning] = useState(false);

    const approved = pass.status === 'Approved';
    const pending = pass.status === 'Pending';
    const nextOut = approved && !pass.checkedOutAt;
    const nextIn = approved && !!pass.checkedOutAt && !pass.checkedInAt;

    const recordScan = async () => {
        setScanning(false);
        setBusy(true);
        setErr('');
        const now = new Date();
        const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        try {
            await onUpdate(nextOut ? { ...pass, checkedOutAt: stamp } : { ...pass, checkedInAt: stamp });
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not record the scan.');
        } finally {
            setBusy(false);
        }
    };

    const title = approved
        ? pass.checkedInAt
            ? 'Pass completed'
            : 'Gate pass approved'
        : pending
        ? 'Waiting for approval'
        : `Pass ${pass.status.toLowerCase()}`;
    const sub = approved
        ? pass.checkedInAt
            ? 'You have returned to the hostel. This pass is closed.'
            : 'Approved by the hostel admin. You are authorized to leave the premises.'
        : pending
        ? 'Your request has been sent to the hostel admin. You can leave once approved.'
        : pass.status === 'Cancelled'
        ? 'This pass was cancelled by the hostel admin and can no longer be used.'
        : 'This pass is not valid for exit.';
    const tone = approved ? '#3a9a5c' : pending ? C.amber : pass.status === 'Rejected' ? C.red : C.muted;
    const badgeBg = approved ? '#e3f4e8' : pending ? C.amberSoft : pass.status === 'Rejected' ? C.redSoft : C.greySoft;

    const rows: { label: string; at?: string; done: boolean }[] = [
        { label: 'Pass created', at: pass.createdAt, done: true },
        { label: 'Admin approved', at: pass.approvedAt, done: !!pass.approvedAt },
        { label: 'Checked out (left hostel)', at: pass.checkedOutAt, done: !!pass.checkedOutAt },
        { label: 'Checked in (returned)', at: pass.checkedInAt, done: !!pass.checkedInAt },
    ];

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ position: 'absolute', left: 12, bottom: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>Gate pass</h1>
            </div>

            <div style={{ ...S.pad, display: 'grid', gap: 16 }}>
                <section style={{ ...S.card, borderRadius: 24, textAlign: 'center', padding: '28px 16px 20px' }}>
                    <div aria-hidden="true" style={{ width: 76, height: 76, margin: '0 auto', borderRadius: '50%', background: badgeBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {pending ? <IconClock size={40} color={tone} /> : <IconCheck size={40} color={tone} />}
                    </div>
                    <h2 style={{ fontSize: 26, fontWeight: 700, color: tone, margin: '16px 0 6px' }}>{title}</h2>
                    <p style={{ color: C.muted, margin: '0 auto', maxWidth: 320, fontSize: 16 }}>{sub}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', marginTop: 22, alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: C.muted, letterSpacing: 0.6 }}>OUT DATE</div>
                            <div style={{ fontSize: 19, fontWeight: 600 }}>{longDate(pass.outAt)}</div>
                        </div>
                        <div style={{ background: C.line, height: 48 }} />
                        <div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: C.muted, letterSpacing: 0.6 }}>OUT TIME</div>
                            <div style={{ fontSize: 19, fontWeight: 600 }}>{timeOnly(pass.outAt)}</div>
                        </div>
                    </div>
                    {pass.destination && (
                        <p style={{ ...S.muted, marginTop: 16, marginBottom: 0 }}>Destination: {pass.destination}</p>
                    )}
                    {pass.reason && <p style={{ ...S.muted, marginTop: pass.destination ? 4 : 16, marginBottom: 0 }}>Reason: {pass.reason}</p>}
                </section>

                <section style={{ ...S.card, borderRadius: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                        <IconHistory size={24} color={C.orange} />
                        <h2 style={{ ...S.h2, margin: 0, fontSize: 21 }}>Pass log</h2>
                    </div>
                    <div style={{ display: 'grid', gap: 14 }}>
                        {rows.map((r) => (
                            <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <Dot done={r.done} />
                                <div style={{ flex: 1, fontWeight: 600, fontSize: 16 }}>{r.label}</div>
                                <div style={{ fontSize: 13, color: C.muted, textAlign: 'right', maxWidth: 190 }}>{r.done ? logStamp(r.at) : 'Pending'}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {err && (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                        {err}
                    </div>
                )}

                {(nextOut || nextIn) && (
                    <>
                        <button style={{ ...S.btnOutline, opacity: busy ? 0.6 : 1 }} onClick={() => setScanning(true)} disabled={busy}>
                            <IconQr size={22} color="#c2410c" /> {nextOut ? 'Scan gate QR to go OUT' : 'Scan gate QR to come IN'}
                        </button>
                        <p style={{ textAlign: 'center', color: C.muted, fontSize: 14, margin: 0 }}>
                            {nextOut ? 'Scan the code at the gate when leaving the hostel.' : 'Scan the code at the gate when you return.'}
                        </p>
                    </>
                )}
            </div>
            {scanning && (nextOut || nextIn) && (
                <QrScanner direction={nextOut ? 'out' : 'in'} onScanned={recordScan} onClose={() => setScanning(false)} />
            )}
        </div>
    );
};
