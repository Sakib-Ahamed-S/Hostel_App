import React from 'react';
import { Student } from '../types';
import { C, S } from '../theme';

type Props = { student: Student; onSignOut: () => void };

const Row = ({ label, value }: { label: string; value: string }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '12px 0', borderBottom: `1px solid ${C.line}` }}>
        <span style={S.muted}>{label}</span>
        <span style={{ fontWeight: 600, textAlign: 'right' }}>{value || '-'}</span>
    </div>
);

export const Profile = ({ student, onSignOut }: Props) => (
    <div style={S.scroll}>
        <div style={{ padding: '20px 16px 0' }}>
            <h1 style={S.h1}>Profile</h1>
        </div>
        <div style={{ ...S.pad, marginTop: 16 }}>
            <section style={{ ...S.card, borderRadius: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
                    <div aria-hidden="true" style={{ width: 56, height: 56, borderRadius: '50%', background: C.orangeSoft, color: '#b4492a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20 }}>
                        {student.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 20, wordBreak: 'break-word' }}>{student.name}</div>
                </div>
                <Row label="Tower" value={student.tower} />
                <Row label="Room" value={student.room} />
                <Row label="Bed" value={student.bed} />
                <Row label="Phone" value={student.phone} />
            </section>
            <button style={{ ...S.btnOutline, marginTop: 18 }} onClick={onSignOut}>Sign out</button>
        </div>
    </div>
);
