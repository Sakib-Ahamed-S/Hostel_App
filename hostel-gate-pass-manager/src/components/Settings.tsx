import React, { useState } from 'react';
import { Student } from '../types';
import { C, S } from '../theme';
import { changeStudentPassword } from '../store';
import { IconBack } from './Icons';

type Props = { student: Student; onBack: () => void; onUpdateStudent: (s: Student) => Promise<void> };

export const Settings = ({ student, onBack }: Props) => {
    const [notifEnabled, setNotifEnabled] = useState(true);
    const [oldPass, setOldPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');
    const [busy, setBusy] = useState(false);

    const changePassword = async () => {
        setErr('');
        setMsg('');
        if (!oldPass) {
            setErr('Your current password is incorrect.');
            return;
        }
        if (newPass.length < 4) {
            setErr('Choose a new password at least 4 characters long.');
            return;
        }
        setBusy(true);
        try {
            const ok = await changeStudentPassword(student.id, oldPass, newPass);
            if (!ok) {
                setErr('Your current password is incorrect.');
                return;
            }
            setOldPass('');
            setNewPass('');
            setMsg('Password updated.');
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not update the password.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>Settings</h1>
            </div>
            <div style={{ ...S.pad, display: 'grid', gap: 18 }}>
                <section style={{ ...S.card, borderRadius: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontWeight: 600 }}>Notifications</div>
                        <div style={{ color: C.muted, fontSize: 13 }}>Gate pass and announcement alerts</div>
                    </div>
                    <button
                        onClick={() => setNotifEnabled((v) => !v)}
                        aria-pressed={notifEnabled}
                        style={{ width: 48, height: 28, borderRadius: 999, border: 'none', background: notifEnabled ? C.orangeBtn : C.greySoft, position: 'relative', cursor: 'pointer', flex: '0 0 auto' }}
                    >
                        <span style={{ position: 'absolute', top: 3, left: notifEnabled ? 23 : 3, width: 22, height: 22, borderRadius: '50%', background: '#fff', transition: 'left 0.15s' }} />
                    </button>
                </section>

                <section style={{ ...S.card, borderRadius: 20 }}>
                    <h2 style={{ ...S.h2, fontSize: 17 }}>Change password</h2>
                    <div style={{ display: 'grid', gap: 12 }}>
                        <div>
                            <label style={S.label}>Current password</label>
                            <input type="password" style={S.input} value={oldPass} onChange={(e) => setOldPass(e.target.value)} />
                        </div>
                        <div>
                            <label style={S.label}>New password</label>
                            <input type="password" style={S.input} value={newPass} onChange={(e) => setNewPass(e.target.value)} />
                        </div>
                        {err && (
                            <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                                {err}
                            </div>
                        )}
                        {msg && (
                            <div role="status" style={{ padding: '10px 12px', background: C.greenSoft, color: C.green, borderRadius: 12, fontSize: 14 }}>
                                {msg}
                            </div>
                        )}
                        <button style={{ ...S.btn, opacity: busy ? 0.6 : 1 }} onClick={changePassword} disabled={busy}>
                            {busy ? 'Updating...' : 'Update password'}
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
};
