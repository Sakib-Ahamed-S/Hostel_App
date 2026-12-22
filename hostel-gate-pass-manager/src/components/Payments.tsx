import React, { useEffect, useState } from 'react';
import { PaymentTxn, Student } from '../types';
import { C, S } from '../theme';
import { errorMessage, loadPayments } from '../store';
import { IconCard, IconUtensils } from './Icons';

type Props = { student: Student };

const fmt = (n: number) => `\u20b9 ${n.toLocaleString('en-IN')}`;

export const Payments = ({ student }: Props) => {
    const [txns, setTxns] = useState<PaymentTxn[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        (async () => {
            setLoading(true);
            setError('');
            try {
                const all = await loadPayments();
                if (active) setTxns(all.filter((t) => t.studentId === student.id));
            } catch (e) {
                if (active) setError(errorMessage(e));
            } finally {
                if (active) setLoading(false);
            }
        })();
        return () => {
            active = false;
        };
    }, [student.id]);

    const hostelTotal = txns.filter((t) => t.category === 'Hostel Fee').reduce((s, t) => s + t.amount, 0);
    const messTotal = txns.filter((t) => t.category === 'Mess Fee').reduce((s, t) => s + t.amount, 0);
    const total = hostelTotal + messTotal;

    const groups: { category: PaymentTxn['category']; items: PaymentTxn[] }[] = [
        { category: 'Hostel Fee' as const, items: txns.filter((t) => t.category === 'Hostel Fee') },
        { category: 'Mess Fee' as const, items: txns.filter((t) => t.category === 'Mess Fee') },
    ].filter((g) => g.items.length > 0);

    return (
        <div style={S.scroll}>
            <div style={{ padding: 'calc(20px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) 0 max(16px, env(safe-area-inset-left, 0px))' }}>
                <h1 style={S.h1}>Payments</h1>
            </div>
            <div style={{ ...S.pad, marginTop: 16, display: 'grid', gap: 18 }}>
                {loading ? (
                    <p style={S.muted}>Loading payments...</p>
                ) : error ? (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                        {error}
                    </div>
                ) : (
                    <>
                        <section style={{ background: `linear-gradient(135deg, ${C.orangeBtn}, ${C.orange})`, borderRadius: 24, padding: 20, color: '#fff' }}>
                            <div style={{ fontSize: 13, opacity: 0.9 }}>Total amount paid</div>
                            <div style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>{fmt(total)}</div>
                            <div style={{ display: 'flex', gap: 22, marginTop: 16, flexWrap: 'wrap' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <IconCard size={20} color="#fff" />
                                    <div>
                                        <div style={{ fontSize: 12, opacity: 0.85 }}>Hostel fee</div>
                                        <div style={{ fontWeight: 700 }}>{fmt(hostelTotal)}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <IconUtensils size={20} color="#fff" />
                                    <div>
                                        <div style={{ fontSize: 12, opacity: 0.85 }}>Mess fee</div>
                                        <div style={{ fontWeight: 700 }}>{fmt(messTotal)}</div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ ...S.h2, margin: 0, fontSize: 19 }}>Transaction history</h2>
                            <span style={{ background: C.orangeSoft, color: '#b4492a', fontWeight: 600, fontSize: 13, padding: '4px 12px', borderRadius: 999 }}>{txns.length} txns</span>
                        </div>

                        {groups.length === 0 && <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 28 }}>No payments recorded yet.</div>}

                        {groups.map((g) => (
                            <div key={g.category} style={{ display: 'grid', gap: 10 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                                        <span style={{ width: 4, height: 16, background: C.orange, borderRadius: 2, display: 'inline-block' }} />
                                        {g.category}
                                    </div>
                                    <div style={{ color: C.orange, fontWeight: 700 }}>{fmt(g.items.reduce((s, t) => s + t.amount, 0))}</div>
                                </div>
                                {g.items.map((t) => (
                                    <div key={t.id} style={{ ...S.card, borderRadius: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div
                                            aria-hidden="true"
                                            style={{ width: 44, height: 44, borderRadius: 12, background: t.category === 'Hostel Fee' ? C.orangeSoft : C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}
                                        >
                                            {t.category === 'Hostel Fee' ? <IconCard size={20} color={C.orange} /> : <IconUtensils size={20} color={C.green} />}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontWeight: 700 }}>{t.label}</div>
                                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                                                <span
                                                    style={{
                                                        background: t.status === 'Confirmed' ? C.greenSoft : C.amberSoft,
                                                        color: t.status === 'Confirmed' ? C.green : C.amber,
                                                        fontWeight: 600,
                                                        fontSize: 12,
                                                        padding: '2px 10px',
                                                        borderRadius: 999,
                                                    }}
                                                >
                                                    {t.status}
                                                </span>
                                                <span style={{ color: C.muted, fontSize: 12 }}>{t.date}</span>
                                            </div>
                                        </div>
                                        <div style={{ fontWeight: 700 }}>{fmt(t.amount)}</div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
};
