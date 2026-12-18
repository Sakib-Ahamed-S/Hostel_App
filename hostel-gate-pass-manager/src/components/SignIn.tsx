import React, { useState } from 'react';
import { Student } from '../types';
import { C, S } from '../theme';
import { studentIdFor } from '../store';
import { Logo } from './Logo';

type Props = { onSignIn: (s: Student) => void };

export const SignIn = ({ onSignIn }: Props) => {
    const [f, setF] = useState({ name: '', tower: '', room: '', bed: '', phone: '' });
    const [err, setErr] = useState('');

    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
        setF({ ...f, [k]: e.target.value });

    const go = () => {
        if (!f.name.trim() || !f.tower || !f.room.trim()) {
            setErr('Please enter your name, tower and room number.');
            return;
        }
        onSignIn({
            id: studentIdFor(f.name, f.tower, f.room),
            name: f.name.trim(),
            tower: f.tower,
            room: f.room.trim(),
            bed: f.bed.trim(),
            phone: f.phone.trim(),
        });
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 24 }}>
            <div style={{ background: C.peach, padding: '48px 20px 28px', borderRadius: '0 0 40px 40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', color: C.ink }}>
                    <Logo size={56} />
                </div>
                <h1 style={{ ...S.h1, marginTop: 24 }}>Welcome to My Poshtell</h1>
                <p style={{ margin: '4px 0 0', color: C.muted, fontSize: 14 }}>
                    Sign in with your room details to request gate passes.
                </p>
            </div>
            <div style={{ ...S.pad, marginTop: 20, display: 'grid', gap: 14 }}>
                <div>
                    <label style={S.label} htmlFor="si-name">Full name</label>
                    <input id="si-name" style={S.input} value={f.name} onChange={set('name')} autoComplete="name" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                        <label style={S.label} htmlFor="si-tower">Tower</label>
                        <select id="si-tower" style={S.input} value={f.tower} onChange={set('tower')}>
                            <option value="">Select</option>
                            {['Tower - 1', 'Tower - 2', 'Tower - 3', 'Tower - 4'].map((t) => (
                                <option key={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={S.label} htmlFor="si-room">Room number</label>
                        <input id="si-room" style={S.input} value={f.room} onChange={set('room')} inputMode="numeric" />
                    </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                        <label style={S.label} htmlFor="si-bed">Bed (optional)</label>
                        <select id="si-bed" style={S.input} value={f.bed} onChange={set('bed')}>
                            <option value="">Select</option>
                            {['A', 'B', 'C', 'D'].map((b) => (
                                <option key={b} value={`Bed ${b}`}>Bed {b}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label style={S.label} htmlFor="si-phone">Phone (optional)</label>
                        <input id="si-phone" style={S.input} value={f.phone} onChange={set('phone')} inputMode="tel" />
                    </div>
                </div>
                {err && (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                        {err}
                    </div>
                )}
                <button style={S.btn} onClick={go}>Sign in</button>
            </div>
        </div>
    );
};
