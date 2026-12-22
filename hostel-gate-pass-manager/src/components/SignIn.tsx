import React, { useState } from 'react';
import { Student } from '../types';
import { C, S } from '../theme';
import { findStudent } from '../store';
import { Logo } from './Logo';

type Props = { onSignIn: (s: Student) => void; onAdmin: () => void };

export const SignIn = ({ onSignIn, onAdmin }: Props) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const go = async () => {
        if (!username.trim() || !password) {
            setErr('Please enter your username and password.');
            return;
        }
        if (username.trim().toLowerCase() === 'admin' && password.trim().toLowerCase() === 'admin') {
            onAdmin();
            return;
        }
        setErr('');
        setBusy(true);
        try {
            const student = await findStudent(username.trim(), password);
            if (!student) {
                setErr("Incorrect username or password. Ask the hostel office if you don't have a login yet.");
                setBusy(false);
                return;
            }
            onSignIn(student);
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not sign in. Please try again.');
            setBusy(false);
        }
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))' }}>
            <div style={{ background: C.peach, padding: 'calc(48px + env(safe-area-inset-top, 0px)) max(20px, env(safe-area-inset-right, 0px)) 28px max(20px, env(safe-area-inset-left, 0px))', borderRadius: '0 0 40px 40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', color: C.ink }}>
                    <Logo size={56} />
                </div>
                <h1 style={{ ...S.h1, marginTop: 24 }}>Welcome to My Poshtell</h1>
                <p style={{ margin: '4px 0 0', color: C.muted, fontSize: 14 }}>Sign in with the username and password given to you by the hostel office.</p>
            </div>
            <div style={{ ...S.pad, marginTop: 20, display: 'grid', gap: 14 }}>
                <div>
                    <label style={S.label} htmlFor="si-user">
                        Username
                    </label>
                    <input id="si-user" style={S.input} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" />
                </div>
                <div>
                    <label style={S.label} htmlFor="si-pass">
                        Password
                    </label>
                    <input
                        id="si-pass"
                        type="password"
                        style={S.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') go();
                        }}
                    />
                </div>
                {err && (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                        {err}
                    </div>
                )}
                <button style={{ ...S.btn, opacity: busy ? 0.6 : 1 }} onClick={go} disabled={busy}>
                    {busy ? 'Signing in...' : 'Sign in'}
                </button>
            </div>
        </div>
    );
};
