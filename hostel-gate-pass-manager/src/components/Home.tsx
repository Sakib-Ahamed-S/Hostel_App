import React from 'react';
import { GatePass, Student } from '../types';
import { C, S, formatBed, formatTower } from '../theme';
import { IconBed, IconBell, IconBowl, IconBuilding, IconCookie, IconDoor, IconFriedEgg, IconMegaphone, IconUser, IconUsers, IconWash, IconWrap, IconWrench } from './Icons';
import { Logo } from './Logo';
import { MENU } from './MessMenu';

type Props = {
    student: Student;
    passes: GatePass[];
    onGatePass: () => void;
    onComplaint: () => void;
    onVisitor: () => void;
    onLaundry: () => void;
    onViewMenu: () => void;
};

const Tile = ({ icon, title, sub, onClick }: { icon: React.ReactNode; title: string; sub: string; onClick?: () => void }) => (
    <button
        onClick={onClick}
        style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 20, padding: '22px 12px', textAlign: 'center', cursor: onClick ? 'pointer' : 'default', fontFamily: 'inherit', color: C.ink, minHeight: 48, touchAction: 'manipulation' }}
    >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>{icon}</div>
        <div style={{ fontWeight: 600, fontSize: 17 }}>{title}</div>
        <div style={{ ...S.muted, marginTop: 2 }}>{sub}</div>
    </button>
);

const RoomBox = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
    <div style={{ background: '#fff', border: `1px solid ${C.orangeSoft}`, borderRadius: 16, padding: 12, minWidth: 0 }}>
        <div style={{ marginBottom: 6 }}>{icon}</div>
        <div style={{ fontSize: 11, fontWeight: 600, color: C.muted, letterSpacing: 0.6 }}>{label}</div>
        <div style={{ fontWeight: 600, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value || '-'}</div>
    </div>
);

const MEAL_VISUALS: Record<string, { bg: string; fg: string; icon: (color: string) => React.ReactNode }> = {
    Breakfast: { bg: '#e3f1ff', fg: '#2f6fb0', icon: (c) => <IconFriedEgg size={24} color={c} /> },
    Lunch: { bg: '#f3e8fb', fg: '#8b5fc9', icon: (c) => <IconWrap size={24} color={c} /> },
    Dinner: { bg: '#dff5f3', fg: '#1b8f82', icon: (c) => <IconBowl size={24} color={c} /> },
};

export const Home = ({ student, passes, onGatePass, onComplaint, onVisitor, onLaundry, onViewMenu }: Props) => {
    const open = passes.filter((p) => p.status === 'Approved' && !p.checkedInAt).length;
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long' });
    const todayMenu = MENU[new Date().getDay()];
    return (
        <div style={S.scroll}>
            <div style={{ background: C.peach, padding: 'calc(20px + env(safe-area-inset-top, 0px)) max(20px, env(safe-area-inset-right, 0px)) 26px max(20px, env(safe-area-inset-left, 0px))', borderRadius: '0 0 36px 36px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Logo size={56} />
                    </div>
                    <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IconBell size={22} />
                    </div>
                </div>
                <div style={{ marginTop: 28, fontSize: 22, color: C.muted }}>Hi,</div>
                <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2, wordBreak: 'break-word' }}>{student.name}</div>
                <div style={{ marginTop: 6, color: C.muted, fontSize: 15 }}>
                    {formatTower(student.tower)} &nbsp;&bull;&nbsp; Room {student.room}
                    {student.bed ? <> &nbsp;&bull;&nbsp; {formatBed(student.bed)}</> : null}
                </div>
            </div>

            <div style={{ ...S.pad, marginTop: 18 }}>
                <div style={{ ...S.card, borderRadius: 20, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, padding: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>
                        <div style={{ color: C.green, marginBottom: 6 }}>
                            <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke={C.green} strokeWidth="2" /><circle cx="12" cy="12" r="5" fill={C.green} /></svg>
                        </div>
                        Active resident
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>
                        <div style={{ marginBottom: 6 }}><IconDoor size={26} color={C.orange} /></div>
                        {open > 0 ? `${open} pass open` : 'Inside hostel'}
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>
                        <div style={{ marginBottom: 6 }}><IconUser size={26} color={C.indigo} /></div>
                        {passes.length} passes total
                    </div>
                </div>

                <h2 style={{ ...S.h2, marginTop: 24, fontSize: 24 }}>Quick actions</h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                    <Tile icon={<IconWrench size={34} color={C.orange} />} title="Complaint" sub="Lodge an issue or request" onClick={onComplaint} />
                    <Tile icon={<IconDoor size={34} color={C.orange} />} title="Gate pass" sub="Request an exit pass" onClick={onGatePass} />
                    <Tile icon={<IconUsers size={34} color={C.green} />} title="Visitor" sub="Request a visitor pass" onClick={onVisitor} />
                    <Tile icon={<IconWash size={34} color={C.orange} />} title="Laundry" sub="View quota and usage" onClick={onLaundry} />
                </div>

                <section style={{ ...S.card, marginTop: 22, background: C.orangeTint, borderColor: C.orangeSoft, borderRadius: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <h2 style={{ ...S.h2, margin: 0, fontSize: 24 }}>My room</h2>
                    </div>
                    <div className="app-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                        <RoomBox icon={<IconBuilding size={24} color={C.orange} />} label="TOWER" value={formatTower(student.tower)} />
                        <RoomBox icon={<IconDoor size={24} color={C.orange} />} label="ROOM NO." value={`Room ${student.room}`} />
                        <RoomBox icon={<IconBed size={24} color={C.orange} />} label="BED NO." value={formatBed(student.bed)} />
                    </div>
                </section>

                <section style={{ ...S.card, marginTop: 18, background: '#fffaf0', borderColor: '#f4e6c3', borderRadius: 24, padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '16px 16px 14px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <IconCookie size={24} />
                        <h2 style={{ ...S.h2, margin: 0, fontSize: 19, flex: 1 }}>Today's Mess</h2>
                        <span style={{ background: '#fdeccd', color: '#8a5300', fontWeight: 600, fontSize: 13, padding: '5px 12px', borderRadius: 999 }}>{today}</span>
                        <button
                            onClick={onViewMenu}
                            style={{ background: 'none', border: 'none', color: C.orange, fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', padding: 0 }}
                        >
                            View Menu
                        </button>
                    </div>
                    {todayMenu.meals.map((meal, i) => {
                        const vis = MEAL_VISUALS[meal.name];
                        return (
                            <div key={meal.name} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '14px 16px', borderTop: i > 0 ? '1px solid #f4e6c3' : 'none' }}>
                                <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 14, background: vis?.bg ?? C.greySoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                                    {vis?.icon(vis.fg)}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }}>
                                        <b style={{ fontSize: 16 }}>{meal.name}</b>
                                        <span style={{ ...S.muted, fontSize: 13 }}>{meal.time}</span>
                                    </div>
                                    <div style={{ color: C.muted, fontSize: 13, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {meal.items.join(' \u2022 ')}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </section>

                <section style={{ ...S.card, marginTop: 18, background: '#faf5ff', borderColor: '#eadcf8', borderRadius: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 12, borderBottom: '1px solid #eadcf8' }}>
                        <IconMegaphone size={26} color={C.indigo} />
                        <h2 style={{ ...S.h2, margin: 0, fontSize: 22 }}>Announcements</h2>
                    </div>
                    <p style={{ textAlign: 'center', color: C.muted, margin: '22px 0 10px', fontSize: 17 }}>No recent announcements</p>
                </section>
            </div>
        </div>
    );
};
