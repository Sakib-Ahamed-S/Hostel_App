import React from 'react';
import { Notice, NoticeCategory } from '../types';
import { C, logStamp, S } from '../theme';
import { IconBack, IconMegaphone } from './Icons';

type Props = {
    notices: Notice[];
    loading?: boolean;
    onBack: () => void;
};

const CAT_STYLE: Record<NoticeCategory, { bg: string; fg: string }> = {
    General: { bg: C.indigoSoft, fg: C.indigo },
    Urgent: { bg: C.redSoft, fg: C.red },
    Maintenance: { bg: '#fff0e6', fg: C.orangeBtn },
    Event: { bg: '#f3e8fb', fg: '#7c3aed' },
    Mess: { bg: C.greenSoft, fg: C.green },
};

export const Notices = ({ notices, loading = false, onBack }: Props) => {
    const sorted = [...notices].sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return b.createdAt.localeCompare(a.createdAt);
    });

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))' }}>
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#fff',
                    borderBottom: `1px solid ${C.line}`,
                    padding: 'calc(14px + env(safe-area-inset-top, 0px)) 14px 14px',
                }}
            >
                <button
                    aria-label="Back"
                    onClick={onBack}
                    style={{ position: 'absolute', left: 10, bottom: 9, background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}
                >
                    <IconBack size={21} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 17 }}>Notices</h1>
            </div>

            <div style={{ ...S.pad, marginTop: 14 }}>
                {loading ? (
                    <p style={S.muted}>Loading notices...</p>
                ) : sorted.length === 0 ? (
                    <div
                        style={{
                            ...S.card,
                            borderRadius: 18,
                            padding: '44px 20px',
                            textAlign: 'center',
                            background: '#fff',
                        }}
                    >
                        <div
                            aria-hidden="true"
                            style={{
                                width: 58,
                                height: 58,
                                margin: '0 auto 14px',
                                borderRadius: '50%',
                                background: '#f4eeff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <IconMegaphone size={26} color={C.indigo} />
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: C.ink }}>No notices posted yet</div>
                        <p style={{ margin: '6px auto 0', maxWidth: 250, fontSize: 12.5, color: C.muted, lineHeight: 1.45 }}>
                            Important announcements and updates from hostel management will appear here.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: 11 }}>
                        {sorted.map((n) => {
                            const st = CAT_STYLE[n.category] ?? CAT_STYLE.General;
                            return (
                                <article
                                    key={n.id}
                                    style={{
                                        ...S.card,
                                        borderRadius: 16,
                                        borderColor: n.pinned ? C.orangeBtn : C.line,
                                        padding: '13px 14px',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 7 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                            <span style={{ background: st.bg, color: st.fg, fontSize: 10.5, fontWeight: 700, padding: '2px 9px', borderRadius: 999 }}>
                                                {n.category}
                                            </span>
                                            {n.pinned && (
                                                <span style={{ background: C.orangeTint, color: C.orangeBtn, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>
                                                    Pinned
                                                </span>
                                            )}
                                        </div>
                                        <span style={{ fontSize: 10.5, color: '#8a8f9e', whiteSpace: 'nowrap' }}>
                                            {logStamp(n.createdAt)}
                                        </span>
                                    </div>
                                    <h2 style={{ margin: '0 0 5px', fontSize: 14.5, fontWeight: 700, color: C.ink }}>{n.title}</h2>
                                    <p style={{ margin: 0, fontSize: 12.5, color: '#4b5563', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                                        {n.body}
                                    </p>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};
