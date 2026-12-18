import React, { useState } from 'react';
import { GatePass, PassType, Student } from '../types';
import { C, S, toLocalInput } from '../theme';
import { IconBack } from './Icons';

type Props = {
    student: Student;
    onBack: () => void;
    onSubmit: (p: GatePass) => Promise<void>;
};

const TYPES: PassType[] = ['Day Out Pass', 'Night Out Pass', 'Home Visit', 'Medical'];

export const NewRequest = ({ student, onBack, onSubmit }: Props) => {
    const now = new Date();
    const later = new Date(now.getTime() + 5 * 60 * 60 * 1000);
    const [type, setType] = useState<PassType>('Day Out Pass');
    const [outAt, setOutAt] = useState(toLocalInput(now));
    const [returnAt, setReturnAt] = useState(toLocalInput(later));
    const [reason, setReason] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        if (!outAt || !returnAt) {
            setErr('Please choose both the out and return date and time.');
            return;
        }
        if (new Date(returnAt) <= new Date(outAt)) {
            setErr('The return time must be after the out time.');
            return;
        }
        setErr('');
        setBusy(true);
        const stamp = toLocalInput(new Date());
        try {
            await onSubmit({
                id: `gp-${Date.now()}`,
                studentId: student.id,
                studentName: student.name,
                tower: student.tower,
                room: student.room,
                type,
                reason: reason.trim(),
                outAt,
                returnAt,
                status: 'Approved',
                createdAt: stamp,
                approvedAt: stamp,
            });
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not submit the request.');
            setBusy(false);
        }
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 16px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>New gate pass</h1>
            </div>
            <div style={{ ...S.pad, display: 'grid', gap: 16 }}>
                <div>
                    <div style={S.label}>Pass type</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {TYPES.map((t) => {
                            const on = t === type;
                            return (
                                <button
                                    key={t}
                                    onClick={() => setType(t)}
                                    style={{ border: 'none', borderRadius: 999, padding: '10px 18px', fontSize: 15, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', background: on ? C.orangeBtn : C.orangeSoft, color: on ? '#fff' : '#3a2a22' }}
                                >
                                    {t}
                                </button>
                            );
                        })}
                    </div>
                </div>
                <div>
                    <label style={S.label} htmlFor="nr-out">Out date and time</label>
                    <input id="nr-out" type="datetime-local" style={S.input} value={outAt} onChange={(e) => setOutAt(e.target.value)} />
                </div>
                <div>
                    <label style={S.label} htmlFor="nr-ret">Return date and time</label>
                    <input id="nr-ret" type="datetime-local" style={S.input} value={returnAt} onChange={(e) => setReturnAt(e.target.value)} />
                </div>
                <div>
                    <label style={S.label} htmlFor="nr-reason">Reason (optional)</label>
                    <textarea id="nr-reason" style={S.textarea} value={reason} onChange={(e) => setReason(e.target.value)} />
                </div>
                {err && (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                        {err}
                    </div>
                )}
                <button style={{ ...S.btn, opacity: busy ? 0.6 : 1 }} onClick={submit} disabled={busy}>
                    {busy ? 'Creating pass...' : 'Get gate pass'}
                </button>
            </div>
        </div>
    );
};
