import React from 'react';
import { GatePass, Notice, Student } from '../types';
import { C, S, formatBed, formatTower, logStamp, shortDate } from '../theme';
import {
    IconBedSolid,
    IconBell,
    IconBowl,
    IconBuildingSolid,
    IconCalendar,
    IconCookie,
    IconDoorOpen,
    IconDoorSolid,
    IconFriedEgg,
    IconMegaphone,
    IconPinkExit,
    IconUsers,
    IconWashFilled,
    IconWrap,
    IconWrench,
} from './Icons';
import { Logo } from './Logo';
import { MENU } from './MessMenu';

type Props = {
    student: Student;
    passes: GatePass[];
    notices?: Notice[];
    onGatePass: () => void;
    onComplaint: () => void;
    onVisitor: () => void;
    onLaundry: () => void;
    onViewMenu: () => void;
    onViewRoomDetails?: () => void;
    onSeeAllActions?: () => void;
    onOpenNotices?: () => void;
};

const Tile = ({ icon, title, sub, onClick }: { icon: React.ReactNode; title: string; sub: string; onClick?: () => void }) => (
    <button
        onClick={onClick}
        style={{
            background: '#fff',
            border: `1px solid #eef0f4`,
            borderRadius: 14,
            padding: '15px 10px 13px',
            textAlign: 'center',
            cursor: onClick ? 'pointer' : 'default',
            fontFamily: 'inherit',
            color: C.ink,
            minHeight: 44,
            boxShadow: '0 2px 8px rgba(16,24,40,0.03)',
            touchAction: 'manipulation',
        }}
    >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 7 }}>{icon}</div>
        <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>{title}</div>
        <div style={{ color: C.muted, fontSize: 11, marginTop: 3, lineHeight: 1.25 }}>{sub}</div>
    </button>
);

const RoomBox = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
    <div style={{ background: '#fff', border: '1px solid #fae5d8', borderRadius: 12, padding: '10px 9px', minWidth: 0 }}>
        <div style={{ marginBottom: 6 }}>{icon}</div>
        <div style={{ fontSize: 9.5, fontWeight: 600, color: '#8a8f9e', letterSpacing: 0.4, marginBottom: 1 }}>{label}</div>
        <div style={{ fontWeight: 700, fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: C.ink }}>{value || '-'}</div>
    </div>
);

const MEAL_VISUALS: Record<string, { bg: string; fg: string; icon: (color: string) => React.ReactNode }> = {
    Breakfast: { bg: '#e3f1ff', fg: '#2f6fb0', icon: (c) => <IconFriedEgg size={20} color={c} /> },
    Lunch: { bg: '#f3e8fb', fg: '#8b5fc9', icon: (c) => <IconWrap size={20} color={c} /> },
    Dinner: { bg: '#dff5f3', fg: '#1b8f82', icon: (c) => <IconBowl size={20} color={c} /> },
};

function fullTowerLabel(t?: string): string {
    const v = (t || '').trim();
    if (!v) return '-';
    const m = v.match(/(\d+)/);
    if (m) return `Tower ${m[1]}`;
    return v;
}

export const Home = ({
    student,
    notices = [],
    onGatePass,
    onComplaint,
    onVisitor,
    onLaundry,
    onViewMenu,
    onViewRoomDetails,
    onSeeAllActions,
    onOpenNotices,
}: Props) => {
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long' });
    const todayMenu = MENU[new Date().getDay()];
    const moveInText = student.moveInDate ? `Move-in: ${shortDate(student.moveInDate)}` : 'Move-in: —';
    const moveOutText = student.moveOutDate ? `Move-out: ${shortDate(student.moveOutDate)}` : 'Move-out: —';
    const recentNotices = [...notices]
        .sort((a, b) => (Boolean(a.pinned) !== Boolean(b.pinned) ? (a.pinned ? -1 : 1) : b.createdAt.localeCompare(a.createdAt)))
        .slice(0, 2);

    return (
        <div style={S.scroll}>
            <div
                style={{
                    backgroundColor: C.peach,
                    backgroundImage: 'linear-gradient(180deg, rgba(253,233,220,0.22) 0%, rgba(253,233,220,0.08) 70%, rgba(253,233,220,0.32) 100%), url(./home-hero.jpg)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'right bottom',
                    backgroundRepeat: 'no-repeat',
                    padding: 'calc(14px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) 24px max(16px, env(safe-area-inset-left, 0px))',
                    borderRadius: '0 0 22px 22px',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                    <Logo size={42} />
                    <button
                        aria-label="Open notices"
                        onClick={onOpenNotices}
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 11,
                            border: 'none',
                            background: 'rgba(255,255,255,0.95)',
                            boxShadow: '0 2px 8px rgba(16,24,40,0.08)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: onOpenNotices ? 'pointer' : 'default',
                            position: 'relative',
                        }}
                    >
                        <IconBell size={18} color={C.ink} />
                        {notices.length > 0 && (
                            <span style={{ position: 'absolute', top: 7, right: 8, width: 7, height: 7, borderRadius: '50%', background: C.orangeBtn }} />
                        )}
                    </button>
                </div>

                <div style={{ marginTop: 18, maxWidth: '67%', position: 'relative', zIndex: 1 }}>
                    <div style={{ fontSize: 15, color: '#374151', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5 }}>
                        Hi, <span role="img" aria-label="wave" style={{ fontSize: 16 }}>&#x1F44B;</span>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.2, wordBreak: 'break-word', color: C.ink, marginTop: 2 }}>
                        {student.name}
                    </div>
                    <div style={{ marginTop: 5, color: '#6b7280', fontSize: 12, fontWeight: 500 }}>
                        {fullTowerLabel(student.tower)} &nbsp;&bull;&nbsp; Room {student.room}
                        {student.bed ? <> &nbsp;&bull;&nbsp; {formatBed(student.bed)}</> : null}
                    </div>
                </div>
            </div>

            <div style={{ ...S.pad, marginTop: 12 }}>
                <div
                    style={{
                        background: '#fff',
                        border: '1px solid #eef0f4',
                        borderRadius: 14,
                        boxShadow: '0 2px 8px rgba(16,24,40,0.03)',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1.05fr 1.1fr',
                        padding: '10px 4px',
                    }}
                >
                    <div style={{ padding: '0 6px', borderRight: '1px solid #eef0f4', minWidth: 0 }}>
                        <div style={{ marginBottom: 6 }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="12" r="9.5" fill="none" stroke={C.greenLine} strokeWidth="2.4" />
                                <circle cx="12" cy="12" r="4.5" fill={C.greenLine} />
                            </svg>
                        </div>
                        <div style={{ fontSize: 10, fontWeight: 600, color: C.ink, lineHeight: 1.25 }}>
                            Active Resident
                        </div>
                    </div>
                    <div style={{ padding: '0 7px', borderRight: '1px solid #eef0f4', minWidth: 0 }}>
                        <div style={{ marginBottom: 6 }}>
                            <IconCalendar size={20} color={C.orangeBtn} />
                        </div>
                        <div style={{ fontSize: 10, fontWeight: 600, color: C.ink, lineHeight: 1.25 }}>
                            {moveInText}
                        </div>
                    </div>
                    <div style={{ padding: '0 6px 0 7px', minWidth: 0 }}>
                        <div style={{ marginBottom: 6 }}>
                            <IconPinkExit size={20} color={C.pinkExit} />
                        </div>
                        <div style={{ fontSize: 10, fontWeight: 600, color: C.ink, lineHeight: 1.25 }}>
                            {moveOutText}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, marginBottom: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.ink }}>Quick Actions</h2>
                    <button
                        onClick={onSeeAllActions || onGatePass}
                        style={{ background: 'none', border: 'none', color: C.orangeBtn, fontWeight: 600, fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit', padding: '2px 0' }}
                    >
                        See All
                    </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Tile icon={<IconWrench size={24} color={C.orangeBtn} />} title="Complaint" sub="Lodge an issue or request" onClick={onComplaint} />
                    <Tile icon={<IconDoorOpen size={24} color={C.orangeBtn} />} title="Gate Pass" sub="Request an exit pass" onClick={onGatePass} />
                    <Tile icon={<IconUsers size={24} color={C.greenLine} />} title="Visitor" sub="Request a visitor pass" onClick={onVisitor} />
                    <Tile icon={<IconWashFilled size={24} color={C.orangeBtn} />} title="Laundry" sub="View quota and usage" onClick={onLaundry} />
                </div>

                <section style={{ marginTop: 16, background: '#fff7f2', border: '1px solid #fae5d8', borderRadius: 16, padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.ink }}>My Room</h2>
                        {onViewRoomDetails && (
                            <button
                                onClick={onViewRoomDetails}
                                style={{ background: 'none', border: 'none', color: C.orangeBtn, fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
                            >
                                View Details
                            </button>
                        )}
                    </div>
                    <div className="app-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                        <RoomBox icon={<IconBuildingSolid size={18} color={C.orangeBtn} />} label="TOWER" value={formatTower(student.tower) ? fullTowerLabel(student.tower) : '-'} />
                        <RoomBox icon={<IconDoorSolid size={18} color={C.orangeBtn} />} label="ROOM NO." value={`Room ${student.room}`} />
                        <RoomBox icon={<IconBedSolid size={18} color={C.orangeBtn} />} label="BED NO." value={formatBed(student.bed)} />
                    </div>
                </section>

                <section style={{ ...S.card, marginTop: 14, background: '#fffaf0', borderColor: '#f4e6c3', borderRadius: 16, padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '12px 13px 10px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <IconCookie size={19} />
                        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, flex: 1 }}>Today's Mess</h2>
                        <span style={{ background: '#fdeccd', color: '#8a5300', fontWeight: 600, fontSize: 11, padding: '3px 9px', borderRadius: 999 }}>{today}</span>
                        <button
                            onClick={onViewMenu}
                            style={{ background: 'none', border: 'none', color: C.orangeBtn, fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
                        >
                            View Menu
                        </button>
                    </div>
                    {todayMenu.meals.map((meal, i) => {
                        const vis = MEAL_VISUALS[meal.name];
                        return (
                            <div key={meal.name} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 13px', borderTop: i > 0 ? '1px solid #f4e6c3' : 'none' }}>
                                <div aria-hidden="true" style={{ width: 38, height: 38, borderRadius: 11, background: vis?.bg ?? C.greySoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                    {vis?.icon(vis.fg)}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', gap: 6, alignItems: 'baseline', flexWrap: 'wrap' }}>
                                        <b style={{ fontSize: 13.5 }}>{meal.name}</b>
                                        <span style={{ ...S.muted, fontSize: 11 }}>{meal.time}</span>
                                    </div>
                                    <div style={{ color: C.muted, fontSize: 11.5, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {meal.items.join(' \u2022 ')}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>

                <section style={{ ...S.card, marginTop: 14, background: '#faf5ff', borderColor: '#eadcf8', borderRadius: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 9, borderBottom: '1px solid #eadcf8' }}>
                        <IconMegaphone size={19} color={C.indigo} />
                        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, flex: 1 }}>Announcements</h2>
                        {onOpenNotices && (
                            <button
                                onClick={onOpenNotices}
                                style={{ background: 'none', border: 'none', color: C.indigo, fontWeight: 600, fontSize: 11.5, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
                            >
                                View All
                            </button>
                        )}
                    </div>
                    {recentNotices.length === 0 ? (
                        <p style={{ textAlign: 'center', color: C.muted, margin: '14px 0 6px', fontSize: 13 }}>No recent announcements</p>
                    ) : (
                        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                            {recentNotices.map((n) => (
                                <button
                                    key={n.id}
                                    onClick={onOpenNotices}
                                    style={{ textAlign: 'left', background: '#fff', border: '1px solid #eadcf8', borderRadius: 12, padding: '9px 11px', cursor: 'pointer', fontFamily: 'inherit', color: C.ink }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                                        <span style={{ fontWeight: 700, fontSize: 12.5 }}>{n.title}</span>
                                        <span style={{ fontSize: 10, color: C.indigo, fontWeight: 600 }}>{n.category}</span>
                                    </div>
                                    <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {n.body}
                                    </div>
                                    <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 3 }}>{logStamp(n.createdAt)}</div>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};
