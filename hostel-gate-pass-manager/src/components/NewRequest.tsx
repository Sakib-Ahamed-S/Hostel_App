import React, { useState } from 'react';
import { GatePass, PassType, Student } from '../types';
import { loadStudentById } from '../store';
import { C, S, toLocalInput } from '../theme';
import { IconBack } from './Icons';

type Props = {
    student: Student;
    onBack: () => void;
    onSubmit: (p: GatePass) => Promise<void>;
};

const TYPES: PassType[] = ['Day Out Pass', 'Overnight Pass', 'Vacation Leave Pass', 'Medical Pass', 'Academic Pass', 'Regular Commuter Pass'];

function splitDateTime(local: string): { date: string; time: string } {
    const [date, time] = local.split('T');
    return { date: date || '', time: time || '' };
}
function joinDateTime(date: string, time: string): string {
    return date && time ? `${date}T${time}` : '';
}

export const NewRequest = ({ student, onBack, onSubmit }: Props) => {
    const now = new Date();
    const later = new Date(now.getTime() + 5 * 60 * 60 * 1000);
    const [type, setType] = useState<PassType>('Day Out Pass');
    const outInit = splitDateTime(toLocalInput(now));
    const retInit = splitDateTime(toLocalInput(later));
    const [outDate, setOutDate] = useState(outInit.date);
    const [outTime, setOutTime] = useState(outInit.time);
    const [retDate, setRetDate] = useState(retInit.date);
    const [retTime, setRetTime] = useState(retInit.time);
    const [destination, setDestination] = useState('');
    const [reason, setReason] = useState('');
    const [emergencyContact, setEmergencyContact] = useState(student.emergencyContact || student.phone || '');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        const outAt = joinDateTime(outDate, outTime);
        const returnAt = joinDateTime(retDate, retTime);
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
            // Re-check latest profile flag so admin toggles take effect immediately.
            let autoApprove = Boolean(student.autoApprove);
            try {
                const fresh = await loadStudentById(student.id);
                if (fresh) autoApprove = Boolean(fresh.autoApprove);
            } catch {
                /* fall back to signed-in profile value */
            }
            await onSubmit({
                id: `gp-${Date.now()}`,
                studentId: student.id,
                studentName: student.name,
                tower: student.tower,
                room: student.room,
                type,
                destination: destination.trim(),
                reason: reason.trim(),
                emergencyContact: emergencyContact.trim(),
                outAt,
                returnAt,
                status: autoApprove ? 'Approved' : 'Pending',
                createdAt: stamp,
                ...(autoApprove ? { approvedAt: stamp } : {}),
            });
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not submit the request.');
            setBusy(false);
        }
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>Apply Gate Pass</h1>
            </div>
            <div style={{ ...S.pad, display: 'grid', gap: 16 }}>
                <div>
                    <label style={S.label} htmlFor="nr-type">
                        Select leave request for
                    </label>
                    <select id="nr-type" style={{ ...S.input, color: C.orange, borderColor: C.orangeBtn, fontWeight: 600 }} value={type} onChange={(e) => setType(e.target.value as PassType)}>
                        {TYPES.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                </div>

                <section style={{ ...S.card, borderColor: C.orangeBtn, borderRadius: 18, display: 'grid', gap: 12 }}>
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: 0.5, marginBottom: 6 }}>OUT DATE &amp; TIME</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <input type="date" style={S.input} value={outDate} onChange={(e) => setOutDate(e.target.value)} />
                            <input type="time" style={S.input} value={outTime} onChange={(e) => setOutTime(e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: 0.5, marginBottom: 6 }}>RETURN DATE &amp; TIME</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <input type="date" style={S.input} value={retDate} onChange={(e) => setRetDate(e.target.value)} />
                            <input type="time" style={S.input} value={retTime} onChange={(e) => setRetTime(e.target.value)} />
                        </div>
                    </div>
                </section>

                <section style={{ ...S.card, borderColor: C.orangeBtn, borderRadius: 18, display: 'grid', gap: 14 }}>
                    <div>
                        <label style={S.label} htmlFor="nr-dest">
                            Destination
                        </label>
                        <input id="nr-dest" style={S.input} value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. Guindy, Chennai" />
                    </div>
                    <div>
                        <label style={S.label} htmlFor="nr-reason">
                            Reason for leave
                        </label>
                        <textarea id="nr-reason" style={S.textarea} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Briefly describe the reason for your request." />
                    </div>
                    <div>
                        <label style={S.label} htmlFor="nr-emg">
                            Emergency contact
                        </label>
                        <input id="nr-emg" style={S.input} value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} inputMode="tel" />
                    </div>
                </section>

                {err && (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                        {err}
                    </div>
                )}
                <button style={{ ...S.btn, opacity: busy ? 0.6 : 1 }} onClick={submit} disabled={busy}>
                    {busy ? 'Submitting...' : 'Submit Request'}
                </button>
            </div>
        </div>
    );
};
