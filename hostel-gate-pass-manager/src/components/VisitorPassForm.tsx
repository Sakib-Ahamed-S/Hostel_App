import React, { useRef, useState } from 'react';
import { Student, VisitorIdProof, VisitorPass, VisitorRelationship } from '../types';
import { C, S, toLocalInput } from '../theme';
import { IconBack, IconImagePlus, IconMinus, IconPlus, IconUsers } from './Icons';

type Props = {
    student: Student;
    onBack: () => void;
    onSubmit: (v: VisitorPass) => Promise<void>;
};

const RELATIONSHIPS: VisitorRelationship[] = ['Father', 'Mother', 'Brother', 'Sister', 'Uncle', 'Aunt', 'Guardian', 'Friend', 'Other'];
const ID_PROOFS: VisitorIdProof[] = ['Aadhaar', 'Driving License', 'Voter ID', 'Passport', 'Other'];

function splitDateTime(local: string): { date: string; time: string } {
    const [date, time] = local.split('T');
    return { date: date || '', time: time || '' };
}
function joinDateTime(date: string, time: string): string {
    return date && time ? `${date}T${time}` : '';
}

export const VisitorPassForm = ({ student, onBack, onSubmit }: Props) => {
    const now = new Date();
    const init = splitDateTime(toLocalInput(now));
    const [visitorName, setVisitorName] = useState('');
    const [relationship, setRelationship] = useState<VisitorRelationship>('Father');
    const [visitorMobile, setVisitorMobile] = useState('');
    const [idProofType, setIdProofType] = useState<VisitorIdProof>('Aadhaar');
    const [idProofNumber, setIdProofNumber] = useState('');
    const [outDate, setOutDate] = useState(init.date);
    const [outTime, setOutTime] = useState(init.time);
    const [visitorCount, setVisitorCount] = useState(1);
    const [purpose, setPurpose] = useState('');
    const [photoDataUrl, setPhotoDataUrl] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setPhotoDataUrl(String(reader.result || ''));
        reader.readAsDataURL(file);
    };

    const submit = async () => {
        const outAt = joinDateTime(outDate, outTime);
        if (!visitorName.trim() || !visitorMobile.trim() || !outAt) {
            setErr('Please enter the visitor name, mobile number, and out date & time.');
            return;
        }
        setErr('');
        setBusy(true);
        try {
            await onSubmit({
                id: `vp-${Date.now()}`,
                studentId: student.id,
                visitorName: visitorName.trim(),
                relationship,
                visitorMobile: visitorMobile.trim(),
                idProofType,
                idProofNumber: idProofNumber.trim(),
                outAt,
                visitorCount,
                purpose: purpose.trim(),
                photoDataUrl,
                status: 'Pending Warden',
                createdAt: new Date().toISOString(),
            });
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not submit the request.');
            setBusy(false);
        }
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>Visitor Pass</h1>
            </div>
            <div style={{ ...S.pad, display: 'grid', gap: 16 }}>
                <section style={{ ...S.card, borderColor: C.orangeBtn, borderRadius: 18, display: 'grid', gap: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: C.orange, fontWeight: 700 }}>
                        <IconUsers size={20} color={C.orange} /> Visitor Details
                    </div>
                    <div>
                        <label style={S.label} htmlFor="vp-name">
                            Visitor Name
                        </label>
                        <input id="vp-name" style={S.input} value={visitorName} onChange={(e) => setVisitorName(e.target.value)} placeholder="Visitor full name" />
                    </div>
                    <div>
                        <label style={S.label} htmlFor="vp-rel">
                            Relationship
                        </label>
                        <select id="vp-rel" style={S.input} value={relationship} onChange={(e) => setRelationship(e.target.value as VisitorRelationship)}>
                            {RELATIONSHIPS.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={S.label} htmlFor="vp-mobile">
                            Visitor Mobile Number
                        </label>
                        <input id="vp-mobile" style={S.input} value={visitorMobile} onChange={(e) => setVisitorMobile(e.target.value)} inputMode="tel" placeholder="98765 43211" />
                    </div>
                    <div>
                        <label style={S.label} htmlFor="vp-idtype">
                            Visitor ID Proof
                        </label>
                        <select id="vp-idtype" style={S.input} value={idProofType} onChange={(e) => setIdProofType(e.target.value as VisitorIdProof)}>
                            {ID_PROOFS.map((p) => (
                                <option key={p} value={p}>
                                    {p}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={S.label} htmlFor="vp-idnum">
                            ID Proof Number
                        </label>
                        <input id="vp-idnum" style={S.input} value={idProofNumber} onChange={(e) => setIdProofNumber(e.target.value)} placeholder="XXXX XXXX XXXX" />
                    </div>
                    <div>
                        <div style={S.label}>Out Date &amp; Time</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <input type="date" style={S.input} value={outDate} onChange={(e) => setOutDate(e.target.value)} />
                            <input type="time" style={S.input} value={outTime} onChange={(e) => setOutTime(e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <div style={S.label}>Number of Visitors</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #aeb1c2', borderRadius: 12, padding: '4px 6px' }}>
                            <button
                                aria-label="Decrease"
                                onClick={() => setVisitorCount((n) => Math.max(1, n - 1))}
                                style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: C.greySoft, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                            >
                                <IconMinus size={18} />
                            </button>
                            <span style={{ fontSize: 18, fontWeight: 600 }}>{visitorCount}</span>
                            <button
                                aria-label="Increase"
                                onClick={() => setVisitorCount((n) => Math.min(6, n + 1))}
                                style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: C.orangeBtn, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                            >
                                <IconPlus size={18} />
                            </button>
                        </div>
                    </div>
                    <div>
                        <label style={S.label} htmlFor="vp-purpose">
                            Purpose of Visit
                        </label>
                        <textarea id="vp-purpose" style={S.textarea} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Briefly describe the reason for your request." />
                    </div>
                    <div>
                        <div style={S.label}>Upload Photo (optional)</div>
                        <input ref={fileRef} type="file" accept="image/*" onChange={pickPhoto} style={{ display: 'none' }} />
                        <button
                            onClick={() => fileRef.current?.click()}
                            style={{ width: '100%', border: `1.5px dashed ${C.orangeBtn}`, background: C.orangeTint, borderRadius: 14, padding: '26px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', color: C.orange, fontFamily: 'inherit' }}
                        >
                            {photoDataUrl ? (
                                <img src={photoDataUrl} alt="Visitor" style={{ width: 64, height: 64, borderRadius: 12, objectFit: 'cover' }} />
                            ) : (
                                <IconImagePlus size={26} color={C.orange} />
                            )}
                            <span style={{ fontWeight: 600, fontSize: 14 }}>{photoDataUrl ? 'Change photo' : 'Click to attach image'}</span>
                        </button>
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
