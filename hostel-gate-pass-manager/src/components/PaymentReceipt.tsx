import React, { useState } from 'react';
import { PaymentTxn, Student } from '../types';
import { getReceiptId, shareOrDownloadReceiptPdf } from '../utils/pdfShare';
import { C, longDate } from '../theme';
import { IconBack, IconCheck, IconCopy, IconDownload, IconInfo, IconShare } from './Icons';

type Props = {
    txn: PaymentTxn;
    student: Student;
    onBack: () => void;
};

const fmt = (n: number) => `\u20b9 ${n.toLocaleString('en-IN')}`;

export const PaymentReceipt = ({ txn, student, onBack }: Props) => {
    const [copied, setCopied] = useState(false);
    const [busy, setBusy] = useState<'download' | 'share' | null>(null);
    const [feedback, setFeedback] = useState('');

    const isMess = txn.category === 'Mess Fee';
    const receiptId = getReceiptId(txn);
    const idLabel = isMess ? 'Transaction ID' : 'Payment Ref ID';
    const heroBg = isMess
        ? 'linear-gradient(135deg, #3f9f4f 0%, #2e813c 58%, #206b2d 100%)'
        : 'linear-gradient(135deg, #ff7e2f 0%, #ee6016 58%, #df4e0c 100%)';

    const copyId = async () => {
        try {
            await navigator.clipboard.writeText(receiptId);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        } catch {
            setFeedback(`Receipt ID: ${receiptId}`);
        }
    };

    const handlePdf = async (mode: 'download' | 'share') => {
        setBusy(mode);
        setFeedback('');
        try {
            const result = await shareOrDownloadReceiptPdf(txn, student, receiptId, true);
            setFeedback(
                result === 'shared'
                    ? `Ready to share ${receiptId}.pdf`
                    : `Downloaded ${receiptId}.pdf`
            );
            window.setTimeout(() => setFeedback(''), 2600);
        } catch (err) {
            setFeedback(err instanceof Error ? err.message : 'Could not create PDF receipt.');
        } finally {
            setBusy(null);
        }
    };

    return (
        <div style={{ minHeight: '100dvh', background: C.bg, paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))' }}>
            <div
                style={{
                    position: 'relative',
                    overflow: 'hidden',
                    background: heroBg,
                    color: '#fff',
                    padding: 'calc(14px + env(safe-area-inset-top, 0px)) 16px 86px',
                }}
            >
                <div aria-hidden="true" style={{ position: 'absolute', right: -26, top: -22, width: 136, height: 136, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                <div aria-hidden="true" style={{ position: 'absolute', right: 32, bottom: 2, width: 112, height: 112, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />

                <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                        aria-label="Back"
                        onClick={onBack}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: '#fff', display: 'flex' }}
                    >
                        <IconBack size={21} color="#fff" />
                    </button>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button
                            aria-label="Download PDF receipt"
                            disabled={busy !== null}
                            onClick={() => void handlePdf('download')}
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 10,
                                border: 'none',
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                opacity: busy ? 0.65 : 1,
                            }}
                        >
                            <IconDownload size={17} color="#fff" />
                        </button>
                        <button
                            aria-label="Share PDF receipt"
                            disabled={busy !== null}
                            onClick={() => void handlePdf('share')}
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 10,
                                border: 'none',
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                opacity: busy ? 0.65 : 1,
                            }}
                        >
                            <IconShare size={16} color="#fff" />
                        </button>
                    </div>
                </div>

                <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', marginTop: 10 }}>
                    <div style={{ fontSize: 12.5, opacity: 0.9, fontWeight: 500 }}>{txn.label}</div>
                    <div style={{ fontSize: 32, fontWeight: 700, marginTop: 3, letterSpacing: '-0.02em' }}>{fmt(txn.amount)}</div>
                </div>
            </div>

            <div style={{ padding: '0 14px', marginTop: -56, position: 'relative', zIndex: 2 }}>
                <div
                    style={{
                        background: '#fff',
                        borderRadius: 18,
                        overflow: 'hidden',
                        boxShadow: '0 8px 24px rgba(16,24,40,0.08)',
                    }}
                >
                    <div style={{ background: '#f2fbf4', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 11 }}>
                        <div
                            aria-hidden="true"
                            style={{
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                background: '#d7f3de',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flex: '0 0 auto',
                            }}
                        >
                            <IconCheck size={16} color="#2e8b3c" />
                        </div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: 14, color: '#399e52' }}>
                                {txn.status === 'Confirmed' ? 'Payment Confirmed' : 'Payment Pending'}
                            </div>
                            <div style={{ fontSize: 11, color: '#8a8f9e', marginTop: 1 }}>Applied to your account</div>
                        </div>
                    </div>

                    {/* Ticket perforation divider with circular side notches */}
                    <div style={{ position: 'relative', height: 18, display: 'flex', alignItems: 'center' }}>
                        <span aria-hidden="true" style={{ position: 'absolute', left: -9, width: 18, height: 18, borderRadius: '50%', background: C.bg }} />
                        <div style={{ flex: 1, margin: '0 16px', borderTop: `1.5px dashed ${isMess ? '#d4e8d7' : '#f8d7c5'}` }} />
                        <span aria-hidden="true" style={{ position: 'absolute', right: -9, width: 18, height: 18, borderRadius: '50%', background: C.bg }} />
                    </div>

                    <div style={{ padding: '4px 16px 8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: `1px solid ${C.line}` }}>
                            <span style={{ fontSize: 12.5, color: '#8a8f9e' }}>Payment For</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{txn.label}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: `1px solid ${C.line}` }}>
                            <span style={{ fontSize: 12.5, color: '#8a8f9e' }}>Amount Paid</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{fmt(txn.amount)}</span>
                        </div>
                        <div style={{ padding: '11px 0', borderBottom: `1px solid ${C.line}` }}>
                            <div style={{ fontSize: 11.5, color: '#8a8f9e', marginBottom: 4 }}>{idLabel}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                                <span style={{ fontSize: 12.5, fontWeight: 700, color: C.ink, wordBreak: 'break-all' }}>{receiptId}</span>
                                <button
                                    aria-label="Copy receipt ID"
                                    onClick={() => void copyId()}
                                    style={{
                                        width: 28,
                                        height: 28,
                                        borderRadius: 7,
                                        border: `1px solid ${C.line}`,
                                        background: copied ? C.greenSoft : '#f6f7fa',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        flex: '0 0 auto',
                                    }}
                                >
                                    {copied ? <IconCheck size={14} color={C.green} /> : <IconCopy size={13} color={C.muted} />}
                                </button>
                            </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0', borderBottom: `1px solid ${C.line}` }}>
                            <span style={{ fontSize: 12.5, color: '#8a8f9e' }}>Date</span>
                            <span style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>{longDate(txn.date)}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 0' }}>
                            <span style={{ fontSize: 12.5, color: '#8a8f9e' }}>Receipt File</span>
                            <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>{receiptId}.pdf</span>
                        </div>
                    </div>

                    <div style={{ background: '#f5f6f9', padding: '12px 15px', display: 'flex', gap: 9, alignItems: 'flex-start', borderTop: `1px solid ${C.line}` }}>
                        <span style={{ flex: '0 0 auto', marginTop: 1 }}>
                            <IconInfo size={15} color="#8a8f9e" />
                        </span>
                        <span style={{ fontSize: 11.5, color: '#8a8f9e', lineHeight: 1.4 }}>
                            This payment has been confirmed and recorded in your hostel account.
                        </span>
                    </div>
                </div>

                {feedback && (
                    <div role="status" style={{ marginTop: 12, textAlign: 'center', fontSize: 12, fontWeight: 600, color: isMess ? '#2e813c' : C.orange }}>
                        {feedback}
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
                    <button
                        disabled={busy !== null}
                        onClick={() => void handlePdf('download')}
                        style={{
                            minHeight: 42,
                            borderRadius: 999,
                            border: `1.5px solid ${isMess ? '#2e813c' : C.orangeBtn}`,
                            background: '#fff',
                            color: isMess ? '#2e813c' : C.orangeBtn,
                            fontWeight: 600,
                            fontSize: 13,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            opacity: busy ? 0.65 : 1,
                        }}
                    >
                        <IconDownload size={16} color={isMess ? '#2e813c' : C.orangeBtn} />
                        Download PDF
                    </button>
                    <button
                        disabled={busy !== null}
                        onClick={() => void handlePdf('share')}
                        style={{
                            minHeight: 42,
                            borderRadius: 999,
                            border: 'none',
                            background: isMess ? '#2e813c' : C.orangeBtn,
                            color: '#fff',
                            fontWeight: 600,
                            fontSize: 13,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            opacity: busy ? 0.65 : 1,
                        }}
                    >
                        <IconShare size={15} color="#fff" />
                        Share PDF
                    </button>
                </div>
            </div>
        </div>
    );
};
