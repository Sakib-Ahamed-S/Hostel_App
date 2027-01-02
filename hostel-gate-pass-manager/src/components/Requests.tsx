import React, { useMemo, useState } from 'react';
import { Complaint, ComplaintCategory, ComplaintStatus, GatePass, PassStatus, PassType, VisitorPass, VisitorPassStatus } from '../types';
import { C, S, formatBed, formatTower, shortDateTime } from '../theme';
import {
    IconBolt,
    IconBroom,
    IconCalendar,
    IconCap,
    IconDayOut,
    IconDoorOpen,
    IconDroplet,
    IconHouseOutline,
    IconLock,
    IconLogIn,
    IconLogOut,
    IconMoon,
    IconPlus,
    IconSearch,
    IconShield,
    IconSliders,
    IconUsers,
    IconWifi,
    IconWrench,
} from './Icons';

export type RequestsTab = 'gatepass' | 'complaints' | 'visitors';

type Props = {
    initialTab?: RequestsTab;
    passes: GatePass[];
    complaints: Complaint[];
    visitorPasses: VisitorPass[];
    onOpenGatePass: (p: GatePass) => void;
    onNewGatePass: () => void;
    onNewComplaint: () => void;
    onNewVisitor: () => void;
    onAdvanceComplaint: (c: Complaint) => void;
    onAdvanceVisitor: (v: VisitorPass) => void;
};

type GateFilter = 'All' | PassStatus;
type ComplaintFilter = 'All' | ComplaintStatus;
type VisitorFilter = 'All' | VisitorPassStatus;

const STATUS_STYLE: Record<PassStatus, { bg: string; fg: string; dot: string; line: string }> = {
    Pending: { bg: C.amberSoft, fg: C.amber, dot: C.amberDot, line: C.amberLine },
    Approved: { bg: C.greenSoft, fg: C.green, dot: C.greenLine, line: C.greenLine },
    Rejected: { bg: C.redSoft, fg: C.red, dot: C.red, line: '#d9776f' },
    Cancelled: { bg: C.greySoft, fg: C.muted, dot: C.muted, line: '#b9bccb' },
};

const PASS_VISUAL: Record<PassType, { bg: string; fg: string; icon: (color: string) => React.ReactNode }> = {
    'Day Out Pass': { bg: C.indigoSoft, fg: C.indigo, icon: (c) => <IconDayOut size={20} color={c} /> },
    'Overnight Pass': { bg: '#ffe5d6', fg: C.orangeBtn, icon: (c) => <IconMoon size={19} color={c} /> },
    'Vacation Leave Pass': { bg: '#ffe5d6', fg: C.orangeBtn, icon: (c) => <IconHouseOutline size={19} color={c} /> },
    'Academic Pass': { bg: '#ffe5d6', fg: C.orangeBtn, icon: (c) => <IconCap size={20} color={c} /> },
    'Medical Pass': { bg: '#fde4e2', fg: '#dc2626', icon: (c) => <IconShield size={19} color={c} /> },
    'Regular Commuter Pass': { bg: '#ddf7e3', fg: C.green, icon: (c) => <IconDoorOpen size={19} color={c} /> },
};

export const StatusPill = ({ status }: { status: PassStatus }) => {
    const m = STATUS_STYLE[status];
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: m.bg, color: m.fg, fontWeight: 600, fontSize: 11, padding: '4px 10px', borderRadius: 999, flex: '0 0 auto' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: m.dot }} />
            {status}
        </span>
    );
};

const COMPLAINT_STATUS_STYLE: Record<ComplaintStatus, { bg: string; fg: string }> = {
    Open: { bg: C.orangeSoft, fg: '#b4492a' },
    'In Progress': { bg: C.indigoSoft, fg: C.indigo },
    Resolved: { bg: C.greenSoft, fg: C.green },
};

const CATEGORY_STYLE: Record<ComplaintCategory, { bg: string; fg: string; icon: (color: string) => React.ReactNode }> = {
    Housekeeping: { bg: C.orangeSoft, fg: '#b4492a', icon: (c) => <IconBroom size={19} color={c} /> },
    Electrical: { bg: '#fdecc8', fg: '#8a5300', icon: (c) => <IconBolt size={19} color={c} /> },
    Plumbing: { bg: C.indigoSoft, fg: C.indigo, icon: (c) => <IconDroplet size={19} color={c} /> },
    'Internet / Wi-Fi': { bg: C.mint, fg: C.green, icon: (c) => <IconWifi size={19} color={c} /> },
    'Access / Security': { bg: C.greySoft, fg: C.muted, icon: (c) => <IconLock size={19} color={c} /> },
    Other: { bg: C.orangeSoft, fg: '#b4492a', icon: (c) => <IconWrench size={19} color={c} /> },
};

const VISITOR_STATUS_STYLE: Record<VisitorPassStatus, { bg: string; fg: string }> = {
    'Pending Warden': { bg: '#fdecc8', fg: '#8a5300' },
    'Pending GM': { bg: C.indigoSoft, fg: C.indigo },
    Approved: { bg: C.greenSoft, fg: C.green },
    Rejected: { bg: C.redSoft, fg: C.red },
};

function dateTime(iso: string): string {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}

const Tabs = ({ active, onChange }: { active: RequestsTab; onChange: (t: RequestsTab) => void }) => {
    const items: { id: RequestsTab; label: string }[] = [
        { id: 'gatepass', label: 'Gate Pass' },
        { id: 'complaints', label: 'Complaints' },
        { id: 'visitors', label: 'Visitors' },
    ];
    return (
        <div style={{ display: 'flex', borderBottom: `1px solid ${C.line}`, marginTop: 10 }}>
            {items.map((it) => {
                const on = it.id === active;
                return (
                    <button
                        key={it.id}
                        onClick={() => onChange(it.id)}
                        style={{
                            flex: 1,
                            padding: '8px 6px',
                            fontWeight: on ? 700 : 500,
                            color: on ? '#b4492a' : C.muted,
                            background: 'none',
                            border: 'none',
                            borderBottomWidth: 2.5,
                            borderBottomStyle: 'solid',
                            borderBottomColor: on ? '#f0a58a' : 'transparent',
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            fontSize: 13.5,
                        }}
                    >
                        {it.label}
                    </button>
                );
            })}
        </div>
    );
};

const Chip = ({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) => (
    <button
        onClick={onClick}
        style={{
            flex: '0 0 auto',
            border: 'none',
            borderRadius: 999,
            padding: '7px 15px',
            fontSize: 12.5,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
            background: on ? C.orangeBtn : C.orangeSoft,
            color: on ? '#fff' : '#3a2a22',
            whiteSpace: 'nowrap',
        }}
    >
        {label}
    </button>
);

export const Requests = ({ initialTab = 'gatepass', passes, complaints, visitorPasses, onOpenGatePass, onNewGatePass, onNewComplaint, onNewVisitor, onAdvanceComplaint, onAdvanceVisitor }: Props) => {
    const [tab, setTab] = useState<RequestsTab>(initialTab);
    const [gateFilter, setGateFilter] = useState<GateFilter>('All');
    const [complaintFilter, setComplaintFilter] = useState<ComplaintFilter>('All');
    const [visitorFilter, setVisitorFilter] = useState<VisitorFilter>('All');
    const [search, setSearch] = useState('');
    const [newestFirst, setNewestFirst] = useState(true);

    const gateShown = passes.filter((p) => gateFilter === 'All' || p.status === gateFilter);

    const complaintCounts = useMemo(
        () => ({
            total: complaints.length,
            open: complaints.filter((c) => c.status === 'Open').length,
            inProgress: complaints.filter((c) => c.status === 'In Progress').length,
            resolved: complaints.filter((c) => c.status === 'Resolved').length,
        }),
        [complaints]
    );
    const complaintShown = complaints
        .filter((c) => complaintFilter === 'All' || c.status === complaintFilter)
        .filter((c) => !search.trim() || `${c.category} ${c.description} ${c.ref}`.toLowerCase().includes(search.trim().toLowerCase()))
        .sort((a, b) => (newestFirst ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)));

    const visitorShown = visitorPasses.filter((v) => visitorFilter === 'All' || v.status === visitorFilter);

    return (
        <div style={{ ...S.scroll, position: 'relative' }}>
            <div style={{ padding: 'calc(16px + env(safe-area-inset-top, 0px)) max(14px, env(safe-area-inset-right, 0px)) 0 max(14px, env(safe-area-inset-left, 0px))' }}>
                <h1 style={S.h1}>Requests</h1>
                <Tabs active={tab} onChange={setTab} />
            </div>

            {tab === 'gatepass' && (
                <>
                    <div className="app-chips" style={{ padding: '12px 14px 4px', display: 'flex', gap: 8, overflowX: 'auto' }}>
                        {(['All', 'Pending', 'Approved', 'Rejected', 'Cancelled'] as GateFilter[]).map((f) => (
                            <Chip key={f} label={f} on={f === gateFilter} onClick={() => setGateFilter(f)} />
                        ))}
                    </div>
                    <div style={{ ...S.pad, marginTop: 8, display: 'grid', gap: 11 }}>
                        {gateShown.length === 0 && (
                            <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 24 }}>
                                {gateFilter === 'All' ? 'No gate pass requests yet. Tap New Request to apply.' : `No ${gateFilter.toLowerCase()} requests.`}
                            </div>
                        )}
                        {gateShown.map((p) => {
                            const vis = PASS_VISUAL[p.type] ?? PASS_VISUAL['Day Out Pass'];
                            return (
                                <button
                                    key={p.id}
                                    onClick={() => onOpenGatePass(p)}
                                    style={{
                                        textAlign: 'left',
                                        background: '#fff',
                                        border: `1.5px solid ${STATUS_STYLE[p.status].line}`,
                                        borderRadius: 16,
                                        padding: '12px 13px',
                                        cursor: 'pointer',
                                        fontFamily: 'inherit',
                                        color: C.ink,
                                        boxShadow: '0 1px 4px rgba(16,24,40,0.03)',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                                        <div aria-hidden="true" style={{ width: 42, height: 42, borderRadius: '50%', background: vis.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                            {vis.icon(vis.fg)}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ color: '#8a8f9e', fontSize: 11.5, lineHeight: 1.2 }}>Reason</div>
                                            <div style={{ fontWeight: 700, fontSize: 14.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}>{p.type}</div>
                                        </div>
                                        <StatusPill status={p.status} />
                                    </div>
                                    <div style={{ borderTop: `1px solid ${C.line}`, margin: '10px 0' }} />
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', minWidth: 0 }}>
                                            <div aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: C.outIconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                                <IconLogOut size={14} color={C.green} />
                                            </div>
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontSize: 9.5, fontWeight: 600, color: '#8a8f9e', letterSpacing: 0.2 }}>OUT DATE &amp; TIME</div>
                                                <div style={{ fontWeight: 600, fontSize: 11.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{shortDateTime(p.outAt)}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', minWidth: 0 }}>
                                            <div aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: C.outIconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                                <IconLogIn size={14} color={C.green} />
                                            </div>
                                            <div style={{ minWidth: 0 }}>
                                                <div style={{ fontSize: 9.5, fontWeight: 600, color: '#8a8f9e', letterSpacing: 0.2 }}>RETURN DATE &amp; TIME</div>
                                                <div style={{ fontWeight: 600, fontSize: 11.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{shortDateTime(p.returnAt)}</div>
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <button
                        onClick={onNewGatePass}
                        className="app-fab"
                        style={{
                            position: 'fixed',
                            right: 'max(14px, calc(50% - 201px))',
                            bottom: 'calc(70px + env(safe-area-inset-bottom, 0px))',
                            height: 46,
                            padding: '0 18px',
                            borderRadius: 999,
                            border: 'none',
                            background: C.orangeBtn,
                            color: '#fff',
                            fontSize: 14,
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            boxShadow: '0 4px 14px rgba(242,107,33,0.35)',
                            zIndex: 4,
                            touchAction: 'manipulation',
                        }}
                    >
                        <IconPlus size={18} color="#fff" /> New Request
                    </button>
                </>
            )}

            {tab === 'complaints' && (
                <>
                    <div style={{ ...S.pad, marginTop: 12 }}>
                        <div style={{ ...S.card, borderRadius: 15, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, padding: '11px 8px', textAlign: 'center' }}>
                            <div>
                                <div style={{ fontSize: 18, fontWeight: 700, color: C.orangeBtn }}>{complaintCounts.total}</div>
                                <div style={{ fontSize: 10, color: C.muted }}>Total</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 18, fontWeight: 700, color: '#b4492a' }}>{complaintCounts.open}</div>
                                <div style={{ fontSize: 10, color: C.muted }}>Open</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 18, fontWeight: 700, color: C.indigo }}>{complaintCounts.inProgress}</div>
                                <div style={{ fontSize: 10, color: C.muted }}>In Progress</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 18, fontWeight: 700, color: C.green }}>{complaintCounts.resolved}</div>
                                <div style={{ fontSize: 10, color: C.muted }}>Resolved</div>
                            </div>
                        </div>
                    </div>
                    <div className="app-chips" style={{ padding: '12px 14px 4px', display: 'flex', gap: 8, overflowX: 'auto' }}>
                        <Chip label={`All (${complaintCounts.total})`} on={complaintFilter === 'All'} onClick={() => setComplaintFilter('All')} />
                        <Chip label={`Open (${complaintCounts.open})`} on={complaintFilter === 'Open'} onClick={() => setComplaintFilter('Open')} />
                        <Chip label={`In Progress (${complaintCounts.inProgress})`} on={complaintFilter === 'In Progress'} onClick={() => setComplaintFilter('In Progress')} />
                        <Chip label={`Resolved (${complaintCounts.resolved})`} on={complaintFilter === 'Resolved'} onClick={() => setComplaintFilter('Resolved')} />
                    </div>
                    <div style={{ ...S.pad, marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
                        <div style={{ flex: 1, position: 'relative' }}>
                            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: C.muted }}>
                                <IconSearch size={16} />
                            </span>
                            <input
                                style={{ ...S.input, paddingLeft: 36 }}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search requests..."
                            />
                        </div>
                        <button
                            aria-label="Toggle sort order"
                            onClick={() => setNewestFirst((v) => !v)}
                            title={newestFirst ? 'Newest first' : 'Oldest first'}
                            style={{ width: 42, height: 42, borderRadius: 11, border: '1px solid #cbd0dc', background: '#fff', color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: '0 0 auto' }}
                        >
                            <IconSliders size={18} />
                        </button>
                    </div>

                    <div style={{ ...S.pad, marginTop: 10, display: 'grid', gap: 11 }}>
                        {complaintShown.length === 0 && (
                            <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 24 }}>
                                {complaints.length === 0 ? 'No complaints yet. Tap New Request to report an issue.' : 'No complaints match your search or filter.'}
                            </div>
                        )}
                        {complaintShown.map((c) => {
                            const cat = CATEGORY_STYLE[c.category];
                            const st = COMPLAINT_STATUS_STYLE[c.status];
                            return (
                                <div key={c.id} style={{ background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 16, padding: '12px 13px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                                        <div aria-hidden="true" style={{ width: 40, height: 40, borderRadius: '50%', background: cat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                            {cat.icon(cat.fg)}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ color: '#8a8f9e', fontSize: 11 }}>Category</div>
                                            <div style={{ fontWeight: 700, fontSize: 14.5 }}>{c.category}</div>
                                        </div>
                                        <span style={{ background: st.bg, color: st.fg, fontWeight: 600, fontSize: 11, padding: '4px 10px', borderRadius: 999, flex: '0 0 auto' }}>{c.status}</span>
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10, fontSize: 11.5, color: C.muted }}>
                                        <span>
                                            {formatTower(c.tower)} &bull; Room {c.room}
                                            {c.bed ? ` \u2022 ${formatBed(c.bed)}` : ''}
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <IconCalendar size={12} /> {dateTime(c.createdAt)}
                                        </span>
                                        <span style={{ fontFamily: 'monospace' }}>#{c.ref}</span>
                                    </div>
                                    <p style={{ margin: '8px 0 0', fontSize: 12.5, lineHeight: 1.4 }}>
                                        [{c.category}] {c.description}
                                    </p>
                                    {c.status !== 'Resolved' && (
                                        <button
                                            onClick={() => onAdvanceComplaint({ ...c, status: c.status === 'Open' ? 'In Progress' : 'Resolved' })}
                                            style={{ marginTop: 10, background: 'none', border: `1.5px solid ${C.orangeBtn}`, color: '#e8590c', borderRadius: 999, padding: '6px 13px', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}
                                        >
                                            {c.status === 'Open' ? 'Mark In Progress' : 'Mark Resolved'}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <button
                        onClick={onNewComplaint}
                        className="app-fab"
                        style={{
                            position: 'fixed',
                            right: 'max(14px, calc(50% - 201px))',
                            bottom: 'calc(70px + env(safe-area-inset-bottom, 0px))',
                            height: 46,
                            padding: '0 18px',
                            borderRadius: 999,
                            border: 'none',
                            background: C.orangeBtn,
                            color: '#fff',
                            fontSize: 14,
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            boxShadow: '0 4px 14px rgba(242,107,33,0.35)',
                            zIndex: 4,
                            touchAction: 'manipulation',
                        }}
                    >
                        <IconPlus size={18} color="#fff" /> New Request
                    </button>
                </>
            )}

            {tab === 'visitors' && (
                <>
                    <div className="app-chips" style={{ padding: '12px 14px 4px', display: 'flex', gap: 8, overflowX: 'auto' }}>
                        {(['All', 'Pending Warden', 'Pending GM', 'Approved', 'Rejected'] as VisitorFilter[]).map((f) => (
                            <Chip key={f} label={f} on={f === visitorFilter} onClick={() => setVisitorFilter(f)} />
                        ))}
                    </div>

                    {visitorShown.length === 0 ? (
                        <div style={{ ...S.pad, marginTop: 48, textAlign: 'center', color: '#c7c9d6' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                                <IconUsers size={44} color="#c7c9d6" />
                            </div>
                            <div style={{ color: C.muted, fontSize: 13.5 }}>No visitor passes found.</div>
                        </div>
                    ) : (
                        <div style={{ ...S.pad, marginTop: 10, display: 'grid', gap: 11 }}>
                            {visitorShown.map((v) => {
                                const st = VISITOR_STATUS_STYLE[v.status];
                                return (
                                    <div key={v.id} style={{ background: '#fff', border: `1.5px solid ${C.line}`, borderRadius: 16, padding: '12px 13px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                                            <div aria-hidden="true" style={{ width: 40, height: 40, borderRadius: '50%', background: C.indigoSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                                <IconUsers size={19} color={C.indigo} />
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ color: '#8a8f9e', fontSize: 11 }}>{v.relationship}</div>
                                                <div style={{ fontWeight: 700, fontSize: 14.5, overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.visitorName}</div>
                                            </div>
                                            <span style={{ background: st.bg, color: st.fg, fontWeight: 600, fontSize: 11, padding: '4px 10px', borderRadius: 999, flex: '0 0 auto' }}>{v.status}</span>
                                        </div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10, fontSize: 11.5, color: C.muted }}>
                                            <span>{v.visitorMobile}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <IconCalendar size={12} /> {dateTime(v.outAt)}
                                            </span>
                                            <span>
                                                {v.visitorCount} visitor{v.visitorCount > 1 ? 's' : ''}
                                            </span>
                                        </div>
                                        {v.purpose && <p style={{ margin: '8px 0 0', fontSize: 12.5, lineHeight: 1.4, color: C.muted }}>{v.purpose}</p>}
                                        {(v.status === 'Pending Warden' || v.status === 'Pending GM') && (
                                            <button
                                                onClick={() => onAdvanceVisitor({ ...v, status: v.status === 'Pending Warden' ? 'Pending GM' : 'Approved' })}
                                                style={{ marginTop: 10, background: 'none', border: `1.5px solid ${C.orangeBtn}`, color: '#e8590c', borderRadius: 999, padding: '6px 13px', fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}
                                            >
                                                {v.status === 'Pending Warden' ? 'Approve (Warden)' : 'Approve (GM)'}
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <button
                        onClick={onNewVisitor}
                        className="app-fab"
                        style={{
                            position: 'fixed',
                            right: 'max(14px, calc(50% - 201px))',
                            bottom: 'calc(70px + env(safe-area-inset-bottom, 0px))',
                            height: 46,
                            padding: '0 18px',
                            borderRadius: 999,
                            border: 'none',
                            background: C.orangeBtn,
                            color: '#fff',
                            fontSize: 14,
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            boxShadow: '0 4px 14px rgba(242,107,33,0.35)',
                            zIndex: 4,
                            touchAction: 'manipulation',
                        }}
                    >
                        <IconPlus size={18} color="#fff" /> Request Pass
                    </button>
                </>
            )}
        </div>
    );
};
