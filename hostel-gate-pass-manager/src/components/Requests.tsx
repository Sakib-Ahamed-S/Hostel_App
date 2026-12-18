import React, { useState } from 'react';
import { GatePass, PassStatus } from '../types';
import { C, S, shortDateTime } from '../theme';
import { IconLogIn, IconLogOut, IconPlus } from './Icons';

type Props = {
    passes: GatePass[];
    onOpen: (p: GatePass) => void;
    onNew: () => void;
};

type Filter = 'All' | PassStatus;

const STATUS_STYLE: Record<PassStatus, { bg: string; fg: string; line: string }> = {
    Pending: { bg: C.amberSoft, fg: C.amber, line: '#e0b050' },
    Approved: { bg: C.greenSoft, fg: C.green, line: C.greenLine },
    Rejected: { bg: C.redSoft, fg: C.red, line: '#d9776f' },
    Cancelled: { bg: C.greySoft, fg: C.muted, line: '#b9bccb' },
};

export const StatusPill = ({ status }: { status: PassStatus }) => {
    const m = STATUS_STYLE[status];
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: m.bg, color: m.fg, fontWeight: 600, fontSize: 13, padding: '6px 14px', borderRadius: 999 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: m.fg }} />
            {status}
        </span>
    );
};

export const Requests = ({ passes, onOpen, onNew }: Props) => {
    const [filter, setFilter] = useState<Filter>('All');
    const shown = passes.filter((p) => filter === 'All' || p.status === filter);
    const filters: Filter[] = ['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'];

    return (
        <div style={{ ...S.scroll, position: 'relative' }}>
            <div style={{ padding: '20px 16px 0' }}>
                <h1 style={S.h1}>Requests</h1>
                <div style={{ display: 'flex', borderBottom: `1px solid ${C.line}`, marginTop: 14 }}>
                    <div style={{ padding: '10px 16px', fontWeight: 600, color: '#b4492a', borderBottom: `3px solid #f0a58a` }}>Gate pass</div>
                    <div style={{ padding: '10px 16px', color: C.muted }}>Complaints</div>
                    <div style={{ padding: '10px 16px', color: C.muted }}>Visitors</div>
                </div>
                <div style={{ display: 'flex', gap: 10, overflowX: 'auto', padding: '16px 0 6px' }}>
                    {filters.map((f) => {
                        const on = f === filter;
                        return (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                style={{ flex: '0 0 auto', border: 'none', borderRadius: 999, padding: '10px 22px', fontSize: 16, fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer', background: on ? C.orangeBtn : C.orangeSoft, color: on ? '#fff' : '#3a2a22' }}
                            >
                                {f}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div style={{ ...S.pad, marginTop: 8, display: 'grid', gap: 14 }}>
                {shown.length === 0 && (
                    <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 28 }}>
                        {filter === 'All' ? 'No gate pass requests yet. Tap New request to apply.' : `No ${filter.toLowerCase()} requests.`}
                    </div>
                )}
                {shown.map((p) => (
                    <button
                        key={p.id}
                        onClick={() => onOpen(p)}
                        style={{ textAlign: 'left', background: '#fff', border: `2px solid ${STATUS_STYLE[p.status].line}`, borderRadius: 22, padding: 16, cursor: 'pointer', fontFamily: 'inherit', color: C.ink }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div aria-hidden="true" style={{ width: 52, height: 52, borderRadius: '50%', background: C.indigoSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                <IconLogIn size={24} color={C.indigo} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ color: C.muted, fontSize: 14 }}>Reason</div>
                                <div style={{ fontWeight: 700, fontSize: 19, overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.type}</div>
                            </div>
                            <StatusPill status={p.status} />
                        </div>
                        <div style={{ borderTop: `1px solid ${C.line}`, margin: '14px 0' }} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                <div aria-hidden="true" style={{ width: 40, height: 40, borderRadius: '50%', background: C.mint, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                    <IconLogOut size={20} color={C.green} />
                                </div>
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: 11, fontWeight: 600, color: C.muted }}>OUT DATE &amp; TIME</div>
                                    <div style={{ fontWeight: 600, fontSize: 14 }}>{shortDateTime(p.outAt)}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                <div aria-hidden="true" style={{ width: 40, height: 40, borderRadius: '50%', background: C.mint, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                    <IconLogIn size={20} color={C.green} />
                                </div>
                                <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: 11, fontWeight: 600, color: C.muted }}>RETURN DATE &amp; TIME</div>
                                    <div style={{ fontWeight: 600, fontSize: 14 }}>{shortDateTime(p.returnAt)}</div>
                                </div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            <button
                onClick={onNew}
                style={{ position: 'fixed', right: 'max(16px, calc(50% - 204px))', bottom: 92, height: 56, padding: '0 24px', borderRadius: 999, border: 'none', background: C.orangeBtn, color: '#fff', fontSize: 18, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(0,0,0,0.18)' }}
            >
                <IconPlus size={22} color="#fff" /> New request
            </button>
        </div>
    );
};
