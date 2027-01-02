import React, { useState } from 'react';
import { Complaint, ComplaintCategory, Student } from '../types';
import { C, S } from '../theme';
import { IconBack, IconBolt, IconBroom, IconDroplet, IconLock, IconWifi, IconWrench } from './Icons';

type Props = {
    student: Student;
    initialCategory?: ComplaintCategory;
    onBack: () => void;
    onSubmit: (c: Complaint) => Promise<void>;
};

const CATEGORIES: { id: ComplaintCategory; icon: React.ReactNode }[] = [
    { id: 'Housekeeping', icon: <IconBroom size={20} /> },
    { id: 'Electrical', icon: <IconBolt size={20} /> },
    { id: 'Plumbing', icon: <IconDroplet size={20} /> },
    { id: 'Internet / Wi-Fi', icon: <IconWifi size={20} /> },
    { id: 'Access / Security', icon: <IconLock size={20} /> },
    { id: 'Other', icon: <IconWrench size={20} /> },
];

function makeRef(): string {
    return `REQ-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export const NewComplaint = ({ student, initialCategory = 'Housekeeping', onBack, onSubmit }: Props) => {
    const [category, setCategory] = useState<ComplaintCategory>(initialCategory);
    const [description, setDescription] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        if (!description.trim()) {
            setErr('Please describe the issue.');
            return;
        }
        setErr('');
        setBusy(true);
        try {
            await onSubmit({
                id: `cm-${Date.now()}`,
                ref: makeRef(),
                studentId: student.id,
                tower: student.tower,
                room: student.room,
                bed: student.bed,
                category,
                description: description.trim(),
                status: 'Open',
                createdAt: new Date().toISOString(),
            });
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not submit the complaint.');
            setBusy(false);
        }
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>New complaint</h1>
            </div>
            <div style={{ ...S.pad, display: 'grid', gap: 16 }}>
                <div>
                    <div style={S.label}>Category</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {CATEGORIES.map((c) => {
                            const on = c.id === category;
                            return (
                                <button
                                    key={c.id}
                                    onClick={() => setCategory(c.id)}
                                    style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', borderRadius: 999, padding: '10px 16px', fontSize: 14, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', background: on ? C.orangeBtn : C.orangeSoft, color: on ? '#fff' : '#3a2a22' }}
                                >
                                    {c.icon}
                                    {c.id}
                                </button>
                            );
                        })}
                    </div>
                </div>
                <div>
                    <label style={S.label} htmlFor="cm-desc">
                        Describe the issue
                    </label>
                    <textarea
                        id="cm-desc"
                        style={{ ...S.textarea, minHeight: 120 }}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="What happened, and where? The more detail, the faster it can be resolved."
                    />
                </div>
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
