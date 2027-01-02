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
        <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: '50%', background: '#3fa564', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
            <IconCheck size={13} color="#fff" />
        </span>
    ) : (
        <span aria-hidden="true" style={{ width: 22, height: 22, borderRadius: '50%', border: '1.8px solid #5f6372', boxSizing: 'border-box', flex: '0 0 auto' }} />
    );

export const PassDetail = ({ pass, onBack, onUpdate }: Props) => {
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    const [scanning, setScanning] = useState(false);

    const approved = pass.status === 'Approved';
    const pending = pass.status === 'Pending';
    const nextOut = approved && !pass.checkedOutAt;
    const nextIn = approved && !!pass.checkedOutAt && !pass.checkedInAt;
    const needsParentApproval = pass.type === 'Overnight Pass' || pass.type === 'Vacation Leave Pass';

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
            ? 'Pass Completed'
            : 'Gate Pass Generated'
        : pending
        ? 'Waiting for Approval'
        : `Pass ${pass.status}`;
    const sub = approved
        ? pass.checkedInAt
            ? 'You have returned to the hostel. This pass is closed.'
            : 'Gate pass completed. You are authorized to leave the premises.'
        : pending
        ? 'Your request has been sent to the warden. You can leave once approved.'
        : pass.status === 'Cancelled'
        ? 'This pass was cancelled by the warden and can no longer be used.'
        : 'This pass is not valid for exit.';
    const tone = approved ? '#4c9c62' : pending ? C.amber : pass.status === 'Rejected' ? C.red : C.muted;
    const badgeBg = approved ? '#e8f5ec' : pending ? C.amberSoft : pass.status === 'Rejected' ? C.redSoft : C.greySoft;

    const rows: { label: string; at?: string; done: boolean }[] = [
        { label: 'Pass created', at: pass.createdAt, done: true },
        ...(needsParentApproval ? [{ label: 'Parent approved', at: pass.createdAt, done: true }] : []),
        { label: 'Warden approved', at: pass.approvedAt, done: !!pass.approvedAt },
        { label: 'Checked out (left hostel)', at: pass.checkedOutAt, done: !!pass.checkedOutAt },
        { label: 'Checked in (returned)', at: pass.checkedInAt, done: !!pass.checkedInAt },
    ];

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'calc(14px + env(safe-area-inset-top, 0px)) 14px 14px' }}>
                <button aria-label="Back" onClick={onBack} style={{ position: 'absolute', left: 10, bottom: 9, background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={21} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 17 }}>Gate Pass</h1>
            </div>

            <div style={{ ...S.pad, display: 'grid', gap: 13 }}>
                <section style={{ ...S.card, borderRadius: 18, textAlign: 'center', padding: '24px 14px 18px' }}>
                    <div aria-hidden="true" style={{ width: 56, height: 56, margin: '0 auto', borderRadius: '50%', background: badgeBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {pending ? <IconClock size={28} color={tone} /> : <IconCheck size={28} color={tone} />}
                    </div>
                    <h2 style={{ fontSize: 18, fontWeight: 700, color: tone, margin: '14px 0 6px' }}>{title}</h2>
                    <p style={{ color: C.muted, margin: '0 auto', maxWidth: 270, fontSize: 12.5, lineHeight: 1.45 }}>{sub}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', marginTop: 18, alignItems: 'center' }}>
                        <div>
                            <div style={{ fontSize: 10, fontWeight: 600, color: '#8a8f9e', letterSpacing: 0.5 }}>OUT DATE</div>
                            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{longDate(pass.outAt)}</div>
                        </div>
                        <div style={{ background: C.line, height: 34 }} />
                        <div>
                            <div style={{ fontSize: 10, fontWeight: 600, color: '#8a8f9e', letterSpacing: 0.5 }}>OUT TIME</div>
                            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>{timeOnly(pass.outAt)}</div>
                        </div>
                    </div>
                    {pass.destination && (
                        <p style={{ ...S.muted, marginTop: 12, marginBottom: 0 }}>Destination: {pass.destination}</p>
                    )}
                    {pass.reason && <p style={{ ...S.muted, marginTop: pass.destination ? 3 : 12, marginBottom: 0 }}>Reason: {pass.reason}</p>}
                </section>

                <section style={{ ...S.card, borderRadius: 18, padding: '14px 14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 13 }}>
                        <IconHistory size={17} color={C.orangeBtn} />
                        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Pass Log</h2>
                    </div>
                    <div style={{ display: 'grid', gap: 11 }}>
                        {rows.map((r) => (
                            <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                                <Dot done={r.done} />
                                <div style={{ flex: 1, fontWeight: 600, fontSize: 13, minWidth: 0 }}>{r.label}</div>
                                <div style={{ fontSize: 11, color: '#8a8f9e', textAlign: 'right', whiteSpace: 'nowrap' }}>{r.done ? logStamp(r.at) : 'Pending'}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {err && (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 11, fontSize: 12.5 }}>
                        {err}
                    </div>
                )}

                {(nextOut || nextIn) && (
                    <>
                        <button style={{ ...S.btnOutline, opacity: busy ? 0.6 : 1 }} onClick={() => setScanning(true)} disabled={busy}>
                            <IconQr size={18} color="#e8590c" /> {nextOut ? 'Scan Gate QR to go OUT' : 'Scan Gate QR to come IN'}
                        </button>
                        <p style={{ textAlign: 'center', color: C.muted, fontSize: 11.5, margin: '-2px 0 0', lineHeight: 1.4 }}>
                            {nextOut ? 'Tap "Scan Gate QR" below and scan the code at the gate when leaving the hostel.' : 'Scan the code at the gate when you return.'}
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
