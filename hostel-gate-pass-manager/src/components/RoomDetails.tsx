import React, { useEffect, useMemo, useState } from 'react';
import { ManualRoommate, Student } from '../types';
import {
    DEFAULT_ROOM_WARDEN,
    deriveFloorFromRoom,
    findWardenPhone,
    formatTowerDashed,
    HOUSEKEEPING_SCHEDULE,
    resolveSharingTier,
} from '../data/hostelContacts';
import {
    deleteManualRoommate,
    loadManualRoommates,
    loadStudents,
    saveManualRoommate,
    saveSimpleRequest,
    subscribeToTables,
} from '../store';
import { C, formatBed, formatTower, S } from '../theme';
import {
    IconBack,
    IconBed,
    IconBedSolid,
    IconBroom,
    IconBuildingSolid,
    IconCalendar,
    IconDoorOpen,
    IconLayers,
    IconPhone,
    IconPinkExit,
    IconPlus,
    IconTrash,
    IconUser,
} from './Icons';

type Props = {
    student: Student;
    onBack: () => void;
};

type DisplayRoommate = {
    id: string;
    name: string;
    usn: string;
    bed: string;
    phone: string;
    course: string;
    photoDataUrl: string;
    source: 'auto' | 'manual';
    addedBy?: 'admin' | 'student';
};

const FULL_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

function fullMonthDate(s?: string): string {
    if (!s) return '-';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${d.getDate()} ${FULL_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function isSelfStudent(other: Student, me: Student): boolean {
    if (other.id.trim().toLowerCase() === me.id.trim().toLowerCase()) return true;
    if (other.username.trim().toLowerCase() === me.username.trim().toLowerCase()) return true;
    return false;
}

const RowIcon = ({ children }: { children: React.ReactNode }) => (
    <div
        aria-hidden="true"
        style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: '#fff3eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: '0 0 auto',
        }}
    >
        {children}
    </div>
);

const DetailRow = ({ icon, label, value, valueColor, last = false }: { icon: React.ReactNode; label: string; value: string; valueColor?: string; last?: boolean }) => (
    <div
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            padding: '12px 14px',
            borderBottom: last ? 'none' : `1px solid #f0f1f5`,
        }}
    >
        <RowIcon>{icon}</RowIcon>
        <div style={{ width: 92, fontSize: 12.5, color: '#6b7280', lineHeight: 1.25, flex: '0 0 auto' }}>{label}</div>
        <div style={{ flex: 1, fontSize: 13.5, fontWeight: 700, color: valueColor || C.ink, textAlign: 'right', wordBreak: 'break-word' }}>
            {value}
        </div>
    </div>
);

export const RoomDetails = ({ student, onBack }: Props) => {
    const [allStudents, setAllStudents] = useState<Student[]>([]);
    const [manual, setManual] = useState<ManualRoommate[]>([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [name, setName] = useState('');
    const [bed, setBed] = useState('');
    const [phone, setPhone] = useState('');
    const [course, setCourse] = useState('');
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    const [moveOutMsg, setMoveOutMsg] = useState('');

    const tier = resolveSharingTier(student.tower, student.sharingTier);
    const towerLabel = formatTowerDashed(student.tower);
    const floorLabel = deriveFloorFromRoom(student.room);
    const wardenDisplay = student.wardenName?.trim() || DEFAULT_ROOM_WARDEN;
    const wardenPhone = student.wardenPhone || findWardenPhone(student.wardenName);

    const refresh = async () => {
        setLoading(true);
        try {
            const [s, m] = await Promise.all([
                loadStudents().catch(() => [] as Student[]),
                loadManualRoommates(student).catch(() => [] as ManualRoommate[]),
            ]);
            setAllStudents(s);
            setManual(m);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void refresh();
        return subscribeToTables('room-details-sync', ['students', 'manual_roommates'], () => {
            void refresh();
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [student.id, student.tower, student.room]);

    const roommates = useMemo<DisplayRoommate[]>(() => {
        const myTower = formatTower(student.tower).toUpperCase();
        const myRoom = (student.room || '').trim().toLowerCase();
        const myName = (student.name || '').trim().toLowerCase();

        const autoList: DisplayRoommate[] = myRoom
            ? allStudents
                  .filter((o) => !isSelfStudent(o, student))
                  .filter((o) => formatTower(o.tower).toUpperCase() === myTower)
                  .filter((o) => (o.room || '').trim().toLowerCase() === myRoom)
                  .map((o) => ({
                      id: `auto-${o.id}`,
                      name: o.name || o.username,
                      usn: o.usn || '',
                      bed: o.bed || '',
                      phone: o.phone || '',
                      course: o.course || '',
                      photoDataUrl: o.photoDataUrl || '',
                      source: 'auto',
                  }))
            : [];

        const seen = new Set(autoList.map((r) => `${r.name.trim().toLowerCase()}|${r.phone.replace(/\D/g, '')}`));
        const manualList: DisplayRoommate[] = manual
            .filter((m) => m.name.trim().toLowerCase() !== myName || m.phone.replace(/\D/g, '') !== (student.phone || '').replace(/\D/g, ''))
            .filter((m) => {
                const key = `${m.name.trim().toLowerCase()}|${m.phone.replace(/\D/g, '')}`;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            })
            .map((m) => ({
                id: m.id,
                name: m.name,
                usn: '',
                bed: m.bed,
                phone: m.phone,
                course: m.course,
                photoDataUrl: '',
                source: 'manual',
                addedBy: m.addedBy,
            }));

        return [...autoList, ...manualList];
    }, [allStudents, manual, student]);

    const addManual = async () => {
        if (!name.trim()) {
            setErr('Please enter your roommate name.');
            return;
        }
        if (name.trim().toLowerCase() === (student.name || '').trim().toLowerCase()) {
            setErr('Enter your roommate details, not your own name.');
            return;
        }
        setErr('');
        setBusy(true);
        try {
            const saved = await saveManualRoommate({
                id: `rm-${Date.now()}`,
                ownerStudentId: student.id,
                tower: student.tower,
                room: student.room,
                name: name.trim(),
                bed: bed.trim(),
                phone: phone.trim(),
                course: course.trim(),
                addedBy: 'student',
            });
            setManual((prev) => [...prev, saved]);
            setName('');
            setBed('');
            setPhone('');
            setCourse('');
            setAdding(false);
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not add roommate.');
        } finally {
            setBusy(false);
        }
    };

    const removeManual = async (id: string, rmName: string) => {
        if (!window.confirm(`Remove roommate "${rmName}"?`)) return;
        try {
            await deleteManualRoommate(id, student.id);
            setManual((prev) => prev.filter((x) => x.id !== id));
        } catch (e) {
            setErr(e instanceof Error ? e.message : 'Could not remove roommate.');
        }
    };

    const requestMoveOut = async () => {
        const details = window.prompt('Tell us your preferred move-out date and reason:');
        if (!details) return;
        await saveSimpleRequest({
            id: `req-${Date.now()}`,
            studentId: student.id,
            kind: 'Move-Out',
            details,
            createdAt: new Date().toISOString(),
            status: 'Submitted',
        });
        setMoveOutMsg('Move-out request sent to the hostel office.');
        window.setTimeout(() => setMoveOutMsg(''), 3000);
    };

    return (
        <div style={{ ...S.scroll, background: C.bg, paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' }}>
            {/* Wavy layered peach hero matching Screenshots 185540 & 185546 */}
            <div
                style={{
                    position: 'relative',
                    overflow: 'hidden',
                    background: '#f6f7fa',
                    padding: 'calc(14px + env(safe-area-inset-top, 0px)) 16px 26px',
                    minHeight: 176,
                }}
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 430 220"
                    preserveAspectRatio="none"
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                >
                    <path d="M0 0h395c-8 46-32 76-82 96-54 22-86 98-140 100-52 2-74-52-173-40V0z" fill="#fde3d3" />
                    <path d="M0 0h338c-12 38-36 62-84 78-46 16-74 78-118 78-48 0-64-48-136-32V0z" fill="#f9d0b8" opacity="0.55" />
                    <path d="M55 0h225c-10 26-28 46-66 58-34 11-58 58-92 56-34-2-48-44-67-114z" fill="#f6c4a8" opacity="0.45" />
                    <path d="M100 0h118c-4 18-16 32-38 40-26 10-46 38-68 24-12-8-14-36-12-64z" fill="#ffe9dc" opacity="0.65" />
                </svg>

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <button
                        aria-label="Back"
                        onClick={onBack}
                        style={{
                            background: 'rgba(255,255,255,0.75)',
                            border: 'none',
                            borderRadius: 10,
                            width: 32,
                            height: 32,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            color: '#2d3142',
                            marginBottom: 8,
                        }}
                    >
                        <IconBack size={18} color="#2d3142" />
                    </button>

                    <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: '#2d3142', letterSpacing: '-0.02em' }}>
                        My Room
                    </h1>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 14 }}>
                        <span style={{ background: '#fff', borderRadius: 999, padding: '6px 13px', fontSize: 12, fontWeight: 600, color: '#2d3142', boxShadow: '0 2px 6px rgba(16,24,40,0.06)' }}>
                            {towerLabel}
                        </span>
                        <span style={{ background: '#fff', borderRadius: 999, padding: '6px 13px', fontSize: 12, fontWeight: 600, color: '#2d3142', boxShadow: '0 2px 6px rgba(16,24,40,0.06)' }}>
                            Room {student.room || '-'}
                        </span>
                        {student.bed && (
                            <span style={{ background: '#fff', borderRadius: 999, padding: '6px 13px', fontSize: 12, fontWeight: 600, color: '#2d3142', boxShadow: '0 2px 6px rgba(16,24,40,0.06)' }}>
                                {formatBed(student.bed)}
                            </span>
                        )}
                    </div>
                    <div style={{ marginTop: 8 }}>
                        <span style={{ display: 'inline-block', background: '#fde6d6', color: C.orangeBtn, borderRadius: 999, padding: '5px 13px', fontSize: 12, fontWeight: 700 }}>
                            {tier}
                        </span>
                    </div>
                </div>
            </div>

            <div style={{ ...S.pad, marginTop: 4, display: 'grid', gap: 14 }}>
                {/* Room Details Card */}
                <section>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: '#8a8f9e', margin: '0 2px 8px' }}>
                        Room Details
                    </div>
                    <div style={{ background: '#fff', borderRadius: 16, border: `1px solid #eef0f4`, boxShadow: '0 2px 8px rgba(16,24,40,0.03)', overflow: 'hidden' }}>
                        <DetailRow icon={<IconBuildingSolid size={16} color={C.orangeBtn} />} label="Building / Tower" value={towerLabel} />
                        <DetailRow icon={<IconLayers size={16} color={C.orangeBtn} />} label="Floor" value={floorLabel} />
                        <DetailRow icon={<IconDoorOpen size={16} color={C.orangeBtn} />} label="Room Number" value={`Room ${student.room || '-'}`} />
                        <DetailRow icon={<IconBedSolid size={16} color={C.orangeBtn} />} label="Bed" value={student.bed ? formatBed(student.bed) : '-'} />
                        <DetailRow icon={<IconBed size={16} color={C.orangeBtn} />} label="Room Type" value={tier} last />
                    </div>
                </section>

                {/* Roommates Card */}
                <section style={{ background: '#fff', borderRadius: 16, border: `1px solid #eef0f4`, boxShadow: '0 2px 8px rgba(16,24,40,0.03)', padding: '14px 14px 8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.ink }}>Roommates</h2>
                        <button
                            onClick={() => {
                                setErr('');
                                setAdding((v) => !v);
                            }}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                border: `1.5px solid ${C.orangeBtn}`,
                                background: adding ? C.orangeTint : '#fff',
                                color: C.orangeBtn,
                                borderRadius: 999,
                                padding: '4px 10px',
                                fontSize: 11,
                                fontWeight: 600,
                                cursor: 'pointer',
                                fontFamily: 'inherit',
                            }}
                        >
                            <IconPlus size={12} color={C.orangeBtn} />
                            {adding ? 'Close' : 'Add'}
                        </button>
                    </div>

                    {adding && (
                        <div style={{ background: C.bg, border: `1px solid ${C.line}`, borderRadius: 12, padding: 11, marginBottom: 10, display: 'grid', gap: 8 }}>
                            <div style={{ fontSize: 11, color: C.muted }}>
                                Add roommate manually (do not enter your own name).
                            </div>
                            <input style={{ ...S.input, minHeight: 38, fontSize: 13 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Roommate full name *" />
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                                <input style={{ ...S.input, minHeight: 38, fontSize: 13 }} value={bed} onChange={(e) => setBed(e.target.value)} placeholder="Bed (e.g. Bed A)" />
                                <input style={{ ...S.input, minHeight: 38, fontSize: 13 }} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" inputMode="tel" />
                            </div>
                            <input style={{ ...S.input, minHeight: 38, fontSize: 13 }} value={course} onChange={(e) => setCourse(e.target.value)} placeholder="Course / branch (optional)" />
                            {err && <div role="alert" style={{ fontSize: 11.5, color: C.red }}>{err}</div>}
                            <button style={{ ...S.btn, minHeight: 38, fontSize: 13, opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={() => void addManual()}>
                                {busy ? 'Saving...' : 'Save Roommate'}
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <p style={{ ...S.muted, margin: '8px 0 12px' }}>Loading roommates...</p>
                    ) : roommates.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '14px 8px 18px', color: C.muted }}>
                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 5 }}>
                                <IconUser size={24} color="#c5cad6" />
                            </div>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: C.ink }}>No roommates listed yet</div>
                            <div style={{ fontSize: 11, marginTop: 2 }}>
                                Same tower &amp; room students appear automatically, or tap <b>Add</b>.
                            </div>
                        </div>
                    ) : (
                        <div>
                            {roommates.map((r, i) => {
                                const metaParts = [
                                    r.usn || r.course,
                                    r.bed ? formatBed(r.bed) : '',
                                ].filter(Boolean);
                                return (
                                    <div
                                        key={r.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 11,
                                            padding: '10px 0',
                                            borderTop: i > 0 ? '1px solid #f0f1f5' : 'none',
                                        }}
                                    >
                                        <div
                                            aria-hidden="true"
                                            style={{
                                                width: 42,
                                                height: 42,
                                                borderRadius: '50%',
                                                overflow: 'hidden',
                                                background: r.source === 'auto' ? C.indigoSoft : '#fff0e6',
                                                color: r.source === 'auto' ? C.indigo : C.orangeBtn,
                                                fontWeight: 700,
                                                fontSize: 15,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flex: '0 0 auto',
                                            }}
                                        >
                                            {r.photoDataUrl ? (
                                                <img src={r.photoDataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                r.name.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontWeight: 700, fontSize: 13.5, color: C.ink, textTransform: 'uppercase', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {r.name}
                                            </div>
                                            <div style={{ fontSize: 11.5, color: '#8a8f9e', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {metaParts.length > 0 ? metaParts.join(' • ') : r.phone || 'Roommate'}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: 6, flex: '0 0 auto' }}>
                                            {r.phone && (
                                                <a
                                                    href={`tel:${r.phone.replace(/\s+/g, '')}`}
                                                    aria-label={`Call ${r.name}`}
                                                    style={{ width: 28, height: 28, borderRadius: '50%', background: '#e8f7ec', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                >
                                                    <IconPhone size={13} color={C.green} />
                                                </a>
                                            )}
                                            {r.source === 'manual' && (
                                                <button
                                                    aria-label={`Remove ${r.name}`}
                                                    onClick={() => void removeManual(r.id, r.name)}
                                                    style={{ width: 28, height: 28, borderRadius: '50%', background: C.redSoft, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                                >
                                                    <IconTrash size={13} color={C.red} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Occupancy Info */}
                <section>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: '#8a8f9e', margin: '2px 2px 8px' }}>
                        Occupancy Info
                    </div>
                    <div style={{ background: '#fff', borderRadius: 16, border: `1px solid #eef0f4`, boxShadow: '0 2px 8px rgba(16,24,40,0.03)', overflow: 'hidden' }}>
                        <DetailRow
                            icon={<IconCalendar size={16} color={C.orangeBtn} />}
                            label="Move-in Date"
                            value={fullMonthDate(student.moveInDate)}
                        />
                        <DetailRow
                            icon={<span style={{ width: 12, height: 12, borderRadius: '50%', background: C.orangeBtn, display: 'inline-block' }} />}
                            label="Status"
                            value="ACTIVE"
                            valueColor={C.greenLine}
                            last
                        />
                    </div>
                </section>

                {/* Move-Out Request Card */}
                <section
                    style={{
                        background: '#fff',
                        borderRadius: 16,
                        border: `1px solid #eef0f4`,
                        boxShadow: '0 2px 8px rgba(16,24,40,0.03)',
                        padding: '14px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                    }}
                >
                    <div aria-hidden="true" style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                        <IconPinkExit size={24} color={C.pinkExit} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: C.ink }}>Move-Out</div>
                        <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2, lineHeight: 1.35 }}>
                            Request move-out from your current room.
                        </div>
                    </div>
                    <button
                        onClick={() => void requestMoveOut()}
                        style={{
                            border: 'none',
                            borderRadius: 11,
                            background: C.orangeBtn,
                            color: '#fff',
                            fontWeight: 600,
                            fontSize: 12.5,
                            padding: '9px 18px',
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            flex: '0 0 auto',
                        }}
                    >
                        Request
                    </button>
                </section>

                {moveOutMsg && (
                    <div role="status" style={{ padding: '9px 12px', background: C.greenSoft, color: C.green, borderRadius: 11, fontSize: 12, fontWeight: 600 }}>
                        {moveOutMsg}
                    </div>
                )}

                {/* Hostel Staff */}
                <section>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: '#8a8f9e', margin: '2px 2px 8px' }}>
                        Hostel Staff
                    </div>
                    <div style={{ background: '#fff', borderRadius: 16, border: `1px solid #eef0f4`, boxShadow: '0 2px 8px rgba(16,24,40,0.03)', overflow: 'hidden' }}>
                        <DetailRow
                            icon={<IconUser size={16} color={C.orangeBtn} />}
                            label="Warden"
                            value={wardenDisplay}
                        />
                        <DetailRow
                            icon={<IconBroom size={16} color={C.orangeBtn} />}
                            label="Housekeeping Schedule"
                            value={HOUSEKEEPING_SCHEDULE}
                            last
                        />
                    </div>
                    {wardenPhone && (
                        <a
                            href={`tel:${wardenPhone.replace(/\s+/g, '')}`}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8, marginLeft: 4, fontSize: 12, fontWeight: 600, color: C.orangeBtn, textDecoration: 'none' }}
                        >
                            <IconPhone size={13} color={C.orangeBtn} /> Call {wardenDisplay} ({wardenPhone})
                        </a>
                    )}
                </section>
            </div>
        </div>
    );
};
