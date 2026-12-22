import React, { useEffect, useMemo, useState } from 'react';
import { LaundryRequest, Student } from '../types';
import { C, S } from '../theme';
import { errorMessage, loadLaundry, saveLaundryRequest } from '../store';
import { IconBack, IconBag, IconHistory, IconRefresh } from './Icons';
import { QrPattern } from './QrPattern';

type Props = { student: Student; onBack?: () => void };

const SEMESTER_QUOTA = 30;

function residentId(studentId: string): string {
    let h = 0;
    for (let i = 0; i < studentId.length; i++) h = (h * 31 + studentId.charCodeAt(i)) | 0;
    const num = Math.abs(h) % 10000;
    return `RES-2026-${String(num).padStart(4, '0')}`;
}

function academicYear(student: Student): string {
    const start = student.agreementStart ? new Date(student.agreementStart).getFullYear() : new Date().getFullYear();
    return `${start}-${start + 1}`;
}

const STATUS_COLOR: Record<LaundryRequest['status'], { bg: string; fg: string }> = {
    Requested: { bg: '#fdecc8', fg: '#8a5300' },
    'In Progress': { bg: '#e1e0fb', fg: '#4a4ac4' },
    Ready: { bg: '#dcf5e3', fg: '#1b7a3a' },
    Collected: { bg: '#ececf2', fg: '#5f6372' },
};

const StatBox = ({ value, label, color }: { value: React.ReactNode; label: string; color: string }) => (
    <div style={{ ...S.card, textAlign: 'center', borderRadius: 16, padding: '18px 8px' }}>
        <div style={{ fontSize: 30, fontWeight: 700, color }}>{value}</div>
        <div style={{ ...S.muted, marginTop: 2 }}>{label}</div>
    </div>
);

export const Laundry = ({ student, onBack }: Props) => {
    const [items, setItems] = useState<LaundryRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [desc, setDesc] = useState('');
    const [bagCount, setBagCount] = useState(1);
    const [busy, setBusy] = useState(false);

    const refresh = async () => {
        setLoading(true);
        setError('');
        try {
            const all = await loadLaundry();
            setItems(all.filter((r) => r.studentId === student.id).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)));
        } catch (e) {
            setError(errorMessage(e));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refresh();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const used = items.length;
    const remaining = Math.max(0, SEMESTER_QUOTA - used);
    const pct = Math.min(100, Math.round((used / SEMESTER_QUOTA) * 100));
    const bagIssued = used > 0;
    const resId = useMemo(() => residentId(student.id), [student.id]);
    const year = useMemo(() => academicYear(student), [student]);

    const submit = async () => {
        if (!desc.trim()) {
            setError('Please describe what you are sending for laundry.');
            return;
        }
        if (remaining <= 0) {
            setError('You have used your full laundry quota for this academic year.');
            return;
        }
        setError('');
        setBusy(true);
        try {
            const r: LaundryRequest = {
                id: `ld-${Date.now()}`,
                studentId: student.id,
                items: desc.trim(),
                bagCount,
                requestedAt: new Date().toISOString(),
                status: 'Requested',
            };
            await saveLaundryRequest(r);
            setDesc('');
            setBagCount(1);
            await refresh();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Could not submit the request.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div style={S.scroll}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                {onBack && (
                    <button aria-label="Back" onClick={onBack} style={{ position: 'absolute', left: 12, bottom: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                        <IconBack size={26} />
                    </button>
                )}
                <h1 style={{ ...S.h1, fontSize: 22 }}>Laundry</h1>
                <button
                    aria-label="Refresh"
                    onClick={refresh}
                    style={{ position: 'absolute', right: 12, bottom: 10, background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.orange }}
                >
                    <IconRefresh size={22} />
                </button>
            </div>

            <div style={{ ...S.pad, display: 'grid', gap: 16 }}>
                <section style={{ ...S.card, borderRadius: 20 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: C.orange, letterSpacing: 0.6, marginBottom: 12 }}>LAUNDRY QR CODE</div>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ border: `1px solid ${C.line}`, borderRadius: 14, padding: 10 }}>
                            <QrPattern seed={student.id} size={140} />
                        </div>
                        <div style={{ flex: 1, minWidth: 140 }}>
                            <div style={{ fontSize: 12, color: C.muted }}>Resident ID</div>
                            <div style={{ fontWeight: 700, fontSize: 17 }}>{resId}</div>
                            <div style={{ fontSize: 12, color: C.muted, marginTop: 10 }}>Academic Year</div>
                            <div style={{ fontWeight: 700, fontSize: 17 }}>{year}</div>
                            <div style={{ color: C.orange, fontWeight: 600, fontSize: 13, marginTop: 10 }}>Show this QR to laundry staff</div>
                        </div>
                    </div>
                </section>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                    <StatBox value={SEMESTER_QUOTA} label="Total" color={C.ink} />
                    <StatBox value={used} label="Used" color={C.indigo} />
                    <StatBox value={remaining} label="Remaining" color={C.green} />
                </div>

                <section style={{ ...S.card, borderRadius: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 12, background: C.greySoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                        <IconBag size={22} color={C.muted} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 16 }}>Laundry Bag</div>
                        <div style={{ ...S.muted }}>{bagIssued ? 'Issued' : 'Not issued yet'}</div>
                    </div>
                    <span
                        style={{
                            background: bagIssued ? C.greenSoft : C.greySoft,
                            color: bagIssued ? C.green : C.muted,
                            fontWeight: 700,
                            fontSize: 12,
                            letterSpacing: 0.4,
                            padding: '6px 14px',
                            borderRadius: 999,
                        }}
                    >
                        {bagIssued ? 'ISSUED' : 'PENDING'}
                    </span>
                </section>

                <section style={{ ...S.card, borderRadius: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <div style={{ fontWeight: 700, fontSize: 16 }}>Laundry usage</div>
                        <div style={{ fontWeight: 700, color: C.muted }}>{pct}%</div>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: C.greySoft, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: C.orangeBtn, borderRadius: 999 }} />
                    </div>
                </section>

                <section style={{ ...S.card, borderRadius: 18, display: 'grid', gap: 12 }}>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>Request a wash</div>
                    <div>
                        <label style={S.label}>What are you sending?</label>
                        <textarea style={S.textarea} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="e.g. 2 shirts, 1 bedsheet, 3 towels" />
                    </div>
                    <div>
                        <label style={S.label}>Number of bags</label>
                        <input
                            type="number"
                            min={1}
                            max={5}
                            style={S.input}
                            value={bagCount}
                            onChange={(e) => setBagCount(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                        />
                    </div>
                    {error && (
                        <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                            {error}
                        </div>
                    )}
                    <button style={{ ...S.btn, opacity: busy || remaining <= 0 ? 0.6 : 1 }} onClick={submit} disabled={busy || remaining <= 0}>
                        {busy ? 'Submitting...' : remaining <= 0 ? 'Quota used for this year' : 'Request wash'}
                    </button>
                </section>

                <section>
                    <h2 style={{ ...S.h2, fontSize: 18 }}>Usage History</h2>
                    {loading ? (
                        <p style={S.muted}>Loading...</p>
                    ) : items.length === 0 ? (
                        <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: '36px 20px', borderRadius: 18 }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, color: '#c7c9d6' }}>
                                <IconHistory size={34} color="#c7c9d6" />
                            </div>
                            No laundry usage recorded yet.
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: 10 }}>
                            {items.map((r) => (
                                <div key={r.id} style={{ ...S.card, borderRadius: 16 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                                        <div style={{ fontWeight: 600 }}>{r.items}</div>
                                        <span style={{ background: STATUS_COLOR[r.status].bg, color: STATUS_COLOR[r.status].fg, fontWeight: 600, fontSize: 12, padding: '2px 10px', borderRadius: 999, flex: '0 0 auto' }}>
                                            {r.status}
                                        </span>
                                    </div>
                                    <div style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>
                                        {r.bagCount} bag{r.bagCount > 1 ? 's' : ''} &bull; {new Date(r.requestedAt).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};
