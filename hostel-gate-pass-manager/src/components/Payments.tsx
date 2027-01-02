import React, { useEffect, useState } from 'react';
import { PaymentTxn, Student } from '../types';
import { C, S, longDate } from '../theme';
import { errorMessage, loadPayments } from '../store';
import { IconBed, IconChevronRight, IconUtensils } from './Icons';

type Props = { student: Student; onOpenReceipt?: (t: PaymentTxn) => void };

const fmt = (n: number) => `\u20b9 ${n.toLocaleString('en-IN')}`;

export const Payments = ({ student, onOpenReceipt }: Props) => {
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

    const groups: { category: PaymentTxn['category']; heading: string; items: PaymentTxn[] }[] = [
        { category: 'Hostel Fee' as const, heading: 'Hostel & Deposit', items: txns.filter((t) => t.category === 'Hostel Fee') },
        { category: 'Mess Fee' as const, heading: 'Mess Fee', items: txns.filter((t) => t.category === 'Mess Fee') },
    ].filter((g) => g.items.length > 0);

    return (
        <div style={S.scroll}>
            <div style={{ padding: 'calc(16px + env(safe-area-inset-top, 0px)) max(14px, env(safe-area-inset-right, 0px)) 0 max(14px, env(safe-area-inset-left, 0px))' }}>
                <h1 style={S.h1}>Payments</h1>
            </div>
            <div style={{ ...S.pad, marginTop: 14, display: 'grid', gap: 16 }}>
                {loading ? (
                    <p style={S.muted}>Loading payments...</p>
                ) : error ? (
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 13 }}>
                        {error}
                    </div>
                ) : (
                    <>
                        <section
                            style={{
                                position: 'relative',
                                overflow: 'hidden',
                                background: 'linear-gradient(135deg, #ff7e2f 0%, #ee6016 58%, #df4e0c 100%)',
                                borderRadius: 18,
                                padding: '18px 16px 16px',
                                color: '#fff',
                                boxShadow: '0 8px 20px rgba(238,96,22,0.22)',
                            }}
                        >
                            <div aria-hidden="true" style={{ position: 'absolute', right: -30, top: -26, width: 124, height: 124, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                            <div aria-hidden="true" style={{ position: 'absolute', right: 16, bottom: -56, width: 128, height: 128, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />

                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <div style={{ fontSize: 11.5, opacity: 0.88, fontWeight: 500 }}>Total Amount Paid</div>
                                <div style={{ fontSize: 28, fontWeight: 700, marginTop: 3, letterSpacing: '-0.02em', lineHeight: 1.15 }}>{fmt(total)}</div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', alignItems: 'center', marginTop: 15, gap: 12 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                                        <div style={{ width: 30, height: 30, borderRadius: 9, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                            <IconBed size={16} color="#fff" />
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ fontSize: 10.5, opacity: 0.84 }}>Hostel Fee</div>
                                            <div style={{ fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fmt(hostelTotal)}</div>
                                        </div>
                                    </div>
                                    <div style={{ height: 28, background: 'rgba(255,255,255,0.28)' }} />
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                                        <div style={{ width: 30, height: 30, borderRadius: 9, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                            <IconUtensils size={16} color="#fff" />
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                            <div style={{ fontSize: 10.5, opacity: 0.84 }}>Mess Fee</div>
                                            <div style={{ fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fmt(messTotal)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                            <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: C.ink }}>Transaction History</h2>
                            <span style={{ background: C.orangeTint, color: C.orangeBtn, fontWeight: 600, fontSize: 11, padding: '3px 10px', borderRadius: 999 }}>
                                {txns.length} txns
                            </span>
                        </div>

                        {groups.length === 0 && <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 24 }}>No payments recorded yet.</div>}

                        {groups.map((g) => (
                            <div key={g.category} style={{ display: 'grid', gap: 9 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 13.5, color: C.ink }}>
                                        <span style={{ width: 3, height: 14, background: C.orangeBtn, borderRadius: 2, display: 'inline-block' }} />
                                        {g.heading}
                                    </div>
                                    <div style={{ color: C.orangeBtn, fontWeight: 700, fontSize: 13 }}>{fmt(g.items.reduce((s, t) => s + t.amount, 0))}</div>
                                </div>
                                {g.items.map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => onOpenReceipt?.(t)}
                                        style={{
                                            ...S.card,
                                            width: '100%',
                                            borderRadius: 14,
                                            padding: '12px 13px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 11,
                                            textAlign: 'left',
                                            cursor: onOpenReceipt ? 'pointer' : 'default',
                                            fontFamily: 'inherit',
                                            color: C.ink,
                                        }}
                                    >
                                        <div
                                            aria-hidden="true"
                                            style={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: 11,
                                                background: t.category === 'Hostel Fee' ? '#fff1e8' : '#e8f7ec',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flex: '0 0 auto',
                                            }}
                                        >
                                            {t.category === 'Hostel Fee' ? <IconBed size={18} color={C.orangeBtn} /> : <IconUtensils size={18} color={C.green} />}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.ink }}>{t.label}</div>
                                            <div style={{ display: 'flex', gap: 7, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
                                                <span
                                                    style={{
                                                        background: t.status === 'Confirmed' ? C.greenSoft : C.amberSoft,
                                                        color: t.status === 'Confirmed' ? C.green : C.amber,
                                                        fontWeight: 600,
                                                        fontSize: 10.5,
                                                        padding: '2px 8px',
                                                        borderRadius: 999,
                                                    }}
                                                >
                                                    {t.status}
                                                </span>
                                                <span style={{ color: '#8a8f9e', fontSize: 11 }}>{longDate(t.date)}</span>
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right', flex: '0 0 auto' }}>
                                            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.ink }}>{fmt(t.amount)}</div>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 2, opacity: 0.45 }}>
                                                <IconChevronRight size={13} color={C.muted} />
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
};
