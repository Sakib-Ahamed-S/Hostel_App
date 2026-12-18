import React from 'react';
import { GatePass, Student } from '../types';
import { C, S } from '../theme';
import { IconBell, IconBuilding, IconBed, IconDoor, IconMegaphone, IconUser, IconUsers, IconUtensils, IconWash, IconWrench } from './Icons';
import { Logo } from './Logo';

type Props = {
    student: Student;
    passes: GatePass[];
    onGatePass: () => void;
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

export const Home = ({ student, passes, onGatePass }: Props) => {
    const open = passes.filter((p) => p.status === 'Approved' && !p.checkedInAt).length;
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long' });
    return (
        <div style={S.scroll}>
            <div style={{ background: C.peach, padding: '20px 20px 26px', borderRadius: '0 0 36px 36px', position: 'relative' }}>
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
                    {student.tower} &nbsp;&bull;&nbsp; Room {student.room}
                    {student.bed ? <> &nbsp;&bull;&nbsp; {student.bed}</> : null}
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
                    <Tile icon={<IconWrench size={34} color={C.orange} />} title="Complaint" sub="Lodge an issue or request" />
                    <Tile icon={<IconDoor size={34} color={C.orange} />} title="Gate pass" sub="Request an exit pass" onClick={onGatePass} />
                    <Tile icon={<IconUsers size={34} color={C.green} />} title="Visitor" sub="Request a visitor pass" />
                    <Tile icon={<IconWash size={34} color={C.orange} />} title="Laundry" sub="View quota and usage" />
                </div>

                <section style={{ ...S.card, marginTop: 22, background: C.orangeTint, borderColor: C.orangeSoft, borderRadius: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <h2 style={{ ...S.h2, margin: 0, fontSize: 24 }}>My room</h2>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                        <RoomBox icon={<IconBuilding size={24} color={C.orange} />} label="TOWER" value={student.tower} />
                        <RoomBox icon={<IconDoor size={24} color={C.orange} />} label="ROOM NO." value={`Room ${student.room}`} />
                        <RoomBox icon={<IconBed size={24} color={C.orange} />} label="BED NO." value={student.bed} />
                    </div>
                </section>

                <section style={{ ...S.card, marginTop: 18, background: '#fffaf0', borderColor: '#f4e6c3', borderRadius: 24, padding: 0 }}>
                    <div style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid #f4e6c3' }}>
                        <IconUtensils size={26} />
                        <h2 style={{ ...S.h2, margin: 0, fontSize: 22, flex: 1 }}>Today's mess</h2>
                        <span style={{ background: '#fdeccd', color: '#8a5300', fontWeight: 600, fontSize: 14, padding: '4px 14px', borderRadius: 999 }}>{today}</span>
                    </div>
                    {[
                        { m: 'Breakfast', t: '7:00 AM - 9:00 AM', d: 'Rava idli, veg sagu, lemon rice with chutney' },
                        { m: 'Lunch', t: '12:30 PM - 2:30 PM', d: 'Bhindi mor kuzhambu, masala dal, chapati' },
                        { m: 'Dinner', t: '7:00 PM - 9:00 PM', d: 'Salad, idli with sambar, thakkali kurma, chapati' },
                    ].map((x, i) => (
                        <div key={x.m} style={{ padding: 16, borderBottom: i < 2 ? '1px solid #f4e6c3' : 'none' }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
                                <b style={{ fontSize: 18 }}>{x.m}</b>
                                <span style={S.muted}>{x.t}</span>
                            </div>
                            <div style={{ color: C.muted, fontSize: 14, marginTop: 2 }}>{x.d}</div>
                        </div>
                    ))}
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
