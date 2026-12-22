import React, { useState } from 'react';
import { C, S } from '../theme';
import { errorMessage, verifyAdminLogin } from '../store';
import { IconBack, IconLock } from './Icons';

type Props = { onBack: () => void; onSuccess: () => void };

export const AdminLogin = ({ onBack, onSuccess }: Props) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const go = async () => {
        if (!username.trim() || !password) {
            setErr('Incorrect admin username or password.');
            return;
        }
        setErr('');
        setBusy(true);
        try {
            const ok = await verifyAdminLogin(username.trim(), password);
            if (ok) {
                onSuccess();
            } else {
                setErr('Incorrect admin username or password.');
                setBusy(false);
            }
        } catch (e) {
            setErr(errorMessage(e));
            setBusy(false);
        }
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>Hostel admin login</h1>
            </div>
            <div style={{ ...S.pad, display: 'grid', gap: 16 }}>
                <div style={{ ...S.card, display: 'flex', alignItems: 'center', gap: 12, background: C.orangeTint, borderColor: C.orangeSoft }}>
                    <IconLock size={26} color={C.orange} />
                    <p style={{ margin: 0, fontSize: 14, color: '#6b4328' }}>
                        For hostel staff only. Sign in to view every gate pass and create student logins.
                    </p>
                </div>
                <div>
                    <label style={S.label} htmlFor="ad-user">Admin username</label>
                    <input id="ad-user" style={S.input} value={username} onChange={(e) => setUsername(e.target.value)} autoCapitalize="none" autoComplete="off" />
                </div>
                <div>
                    <label style={S.label} htmlFor="ad-pass">Admin password</label>
                    <input
                        id="ad-pass"
                        type="password"
                        style={S.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') go();
                        }}
                        autoComplete="off"
                    />
                </div>
                {err && (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                        {err}
                    </div>
                )}
                <button style={{ ...S.btn, opacity: busy ? 0.6 : 1 }} onClick={go} disabled={busy}>
                    {busy ? 'Signing in...' : 'Sign in as admin'}
                </button>
            </div>
        </div>
    );
};
