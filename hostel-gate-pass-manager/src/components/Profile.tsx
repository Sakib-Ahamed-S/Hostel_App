import React, { useRef, useState } from 'react';
import { readPhotoAsDataUrl } from '../utils/readPhoto';
import { AGREEMENT_SECTIONS, downloadAgreementPdf } from '../utils/pdfShare';
import { APP_VERSION_NAME } from '../appVersion';
import { Student } from '../types';
import { C, S, formatBed, formatTower, longDate } from '../theme';
import { saveSimpleRequest } from '../store';
import { IconCamera, IconCard, IconChevronRight, IconClose, IconDocument, IconDoor, IconEdit, IconGear, IconImagePlus, IconLogOut, IconShield, IconUser, IconWash } from './Icons';

function hashNum(s: string): number {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
}

function studentIdCode(id: string): string {
    return `STU-2026-${String(hashNum(id) % 100000).padStart(5, '0')}`;
}

function academicYear(student: Student): string {
    const start = student.agreementStart ? new Date(student.agreementStart).getFullYear() : new Date().getFullYear();
    return `${start}-${start + 1}`;
}

function maskAadhaar(num: string): string {
    const digits = (num || '').replace(/\D/g, '');
    if (!digits) return '';
    const last4 = digits.slice(-4).padStart(4, '0');
    return `XXXX XXXX ${last4}`;
}

type Props = {
    student: Student;
    onSignOut: () => void;
    onUpdateStudent: (s: Student) => Promise<void>;
    onOpenPayments: () => void;
    onOpenLaundry: () => void;
    onOpenSettings: () => void;
    onOpenLegal: () => void;
};

const Row = ({ label, value }: { label: string; value: string }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '12px 0', borderBottom: `1px solid ${C.line}` }}>
        <span style={S.muted}>{label}</span>
        <span style={{ fontWeight: 600, textAlign: 'right' }}>{value || '-'}</span>
    </div>
);

const EditRow = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
    <div style={{ padding: '8px 0' }}>
        <label style={S.label}>{label}</label>
        <input style={S.input} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
);

const Field = ({ label, value }: { label: string; value: string }) => (
    <div style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 16, padding: 12 }}>
        <div style={{ fontSize: 12, color: C.muted, marginBottom: 2 }}>{label}</div>
        <div style={{ fontWeight: 700 }}>{value || '-'}</div>
    </div>
);

const NavRow = ({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) => (
    <button onClick={onClick} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: 'none', borderBottom: `1px solid ${C.line}`, padding: '16px 14px', cursor: 'pointer', fontFamily: 'inherit', color: C.ink, textAlign: 'left' }}>
        <div aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 10, background: C.orangeTint, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
            {icon}
        </div>
        <div style={{ flex: 1, fontWeight: 600, fontSize: 16 }}>{label}</div>
        <IconChevronRight size={20} color={C.muted} />
    </button>
);

const KycCard = ({ bg, icon, label, onView }: { bg: string; icon: React.ReactNode; label: string; onView: () => void }) => (
    <div style={{ background: bg, borderRadius: 18, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 96 }}>
        <div>{icon}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>{label}</span>
            <button onClick={onView} style={{ background: 'none', border: 'none', color: C.orange, fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                View
            </button>
        </div>
    </div>
);

const ModalShell = ({ onClose, children }: { onClose: () => void; children: React.ReactNode }) => (
    <div
        style={{ position: 'fixed', inset: 0, background: 'rgba(15,17,23,0.55)', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
        onClick={onClose}
    >
        <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: 24, padding: 22, width: '100%', maxWidth: 400, maxHeight: '82vh', overflowY: 'auto' }}
        >
            {children}
        </div>
    </div>
);

const ModalHeader = ({ bg, icon, title, onClose }: { bg: string; icon: React.ReactNode; title: string; onClose: () => void }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', minWidth: 0 }}>
            <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: 14, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                {icon}
            </div>
            <div style={{ fontWeight: 700, fontSize: 19 }}>{title}</div>
        </div>
        <button aria-label="Close" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, padding: 4, flex: '0 0 auto' }}>
            <IconClose size={22} />
        </button>
    </div>
);

const KV = ({ label, value }: { label: string; value: string }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <span style={{ color: C.muted }}>{label}</span>
        <b style={{ textAlign: 'right' }}>{value || '-'}</b>
    </div>
);

export const Profile = ({ student, onSignOut, onUpdateStudent, onOpenPayments, onOpenLaundry, onOpenSettings, onOpenLegal }: Props) => {
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState(student);
    const [busy, setBusy] = useState(false);
    const [kycOpen, setKycOpen] = useState<null | 'aadhaar' | 'studentId' | 'photo' | 'medical'>(null);
    const [agreementOpen, setAgreementOpen] = useState(false);
    const [agreementBusy, setAgreementBusy] = useState(false);
    const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
    const [photoBusy, setPhotoBusy] = useState(false);
    const [photoError, setPhotoError] = useState('');
    const fileRef = useRef<HTMLInputElement>(null);
    const cameraRef = useRef<HTMLInputElement>(null);

    const set = (k: keyof Student) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

    const startEdit = () => {
        setForm(student);
        setEditing(true);
    };

    const save = async () => {
        setBusy(true);
        try {
            await onUpdateStudent(form);
            setEditing(false);
        } finally {
            setBusy(false);
        }
    };

    const pickPhoto = () => {
        setPhotoError('');
        setPhotoMenuOpen(true);
    };

    const onPhotoChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setPhotoBusy(true);
        setPhotoError('');
        try {
            const dataUrl = await readPhotoAsDataUrl(file);
            await onUpdateStudent({ ...student, photoDataUrl: dataUrl });
            setPhotoMenuOpen(false);
        } catch (err) {
            setPhotoError(err instanceof Error ? err.message : 'Could not save photo.');
        } finally {
            setPhotoBusy(false);
        }
    };

    const removePhoto = async () => {
        setPhotoBusy(true);
        setPhotoError('');
        try {
            await onUpdateStudent({ ...student, photoDataUrl: '' });
            setPhotoMenuOpen(false);
        } catch (err) {
            setPhotoError(err instanceof Error ? err.message : 'Could not remove photo.');
        } finally {
            setPhotoBusy(false);
        }
    };

    const requestRoomChange = async () => {
        const details = window.prompt('Briefly describe the room change you would like (preferred tower, room or reason):');
        if (!details) return;
        await saveSimpleRequest({ id: `req-${Date.now()}`, studentId: student.id, kind: 'Room Change', details, createdAt: new Date().toISOString(), status: 'Submitted' });
        window.alert('Your room change request has been sent to the hostel office.');
    };

    const requestMoveOut = async () => {
        const details = window.prompt('Tell us your preferred move-out date and the reason:');
        if (!details) return;
        await saveSimpleRequest({ id: `req-${Date.now()}`, studentId: student.id, kind: 'Move-Out', details, createdAt: new Date().toISOString(), status: 'Submitted' });
        window.alert('Your move-out request has been sent to the hostel office.');
    };

    const downloadAgreement = () => {
        setAgreementOpen(true);
    };

    const handleDownloadAgreementPdf = async () => {
        setAgreementBusy(true);
        try {
            await downloadAgreementPdf(student);
        } finally {
            setAgreementBusy(false);
        }
    };

    const initials = (student.name || student.username).split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

    return (
        <div style={S.scroll}>
            <div style={{ padding: 'calc(20px + env(safe-area-inset-top, 0px)) max(16px, env(safe-area-inset-right, 0px)) 0 max(16px, env(safe-area-inset-left, 0px))', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h1 style={S.h1}>Student Profile</h1>
                <button
                    aria-label={editing ? 'Stop editing' : 'Edit profile'}
                    onClick={() => (editing ? setEditing(false) : startEdit())}
                    style={{ width: 40, height: 40, borderRadius: 12, background: C.orangeTint, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                    <IconEdit size={20} color={C.orange} />
                </button>
            </div>

            <div style={{ ...S.pad, marginTop: 16, display: 'grid', gap: 18 }}>
                <section style={{ ...S.card, borderRadius: 24 }}>
                    <div style={{ display: 'flex', gap: 14 }}>
                        <div style={{ position: 'relative', flex: '0 0 auto' }}>
                            {student.photoDataUrl ? (
                                <img src={student.photoDataUrl} alt="" style={{ width: 68, height: 68, borderRadius: '50%', objectFit: 'cover' }} />
                            ) : (
                                <div aria-hidden="true" style={{ width: 68, height: 68, borderRadius: '50%', background: C.orangeSoft, color: '#b4492a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 22 }}>
                                    {initials}
                                </div>
                            )}
                            <button
                                aria-label="Change profile photo"
                                onClick={pickPhoto}
                                style={{ position: 'absolute', right: -2, bottom: -2, width: 28, height: 28, borderRadius: '50%', background: C.orangeBtn, border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                            >
                                <IconCamera size={14} color="#fff" />
                            </button>
                            <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={onPhotoChosen} style={{ display: 'none' }} />
                            <input ref={fileRef} type="file" accept="image/*" onChange={onPhotoChosen} style={{ display: 'none' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            {editing ? (
                                <input style={{ ...S.input, fontWeight: 700, fontSize: 17, height: 38, marginBottom: 6 }} value={form.name} onChange={(e) => set('name')(e.target.value)} />
                            ) : (
                                <div style={{ fontWeight: 700, fontSize: 19, wordBreak: 'break-word' }}>{student.name}</div>
                            )}
                            <div style={{ color: C.muted, fontSize: 13 }}>USN: {student.usn || '-'}</div>
                            <div style={{ color: C.muted, fontSize: 13 }}>{student.course || '-'}</div>
                        </div>
                    </div>
                    <div style={{ marginTop: 10, display: 'grid', gap: 2 }}>
                        {editing ? (
                            <>
                                <EditRow label="Phone" value={form.phone} onChange={set('phone')} />
                                <EditRow label="Email" value={form.email} onChange={set('email')} />
                            </>
                        ) : (
                            <>
                                <div style={{ fontSize: 14, color: C.muted, marginTop: 8 }}>{student.phone || '-'}</div>
                                <div style={{ fontSize: 14, color: C.muted }}>{student.email || '-'}</div>
                            </>
                        )}
                    </div>
                </section>

                <section>
                    <h2 style={{ ...S.h2, fontSize: 18 }}>Personal information</h2>
                    {editing ? (
                        <div style={{ display: 'grid', gap: 10 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={S.label}>Gender</label>
                                    <input style={S.input} value={form.gender} onChange={(e) => set('gender')(e.target.value)} />
                                </div>
                                <div>
                                    <label style={S.label}>Blood group</label>
                                    <input style={S.input} value={form.bloodGroup} onChange={(e) => set('bloodGroup')(e.target.value)} />
                                </div>
                                <div>
                                    <label style={S.label}>Date of birth</label>
                                    <input type="date" style={S.input} value={form.dob} onChange={(e) => set('dob')(e.target.value)} />
                                </div>
                            </div>
                            <div>
                                <label style={S.label}>Aadhaar number</label>
                                <input style={S.input} value={form.aadhaarNumber} onChange={(e) => set('aadhaarNumber')(e.target.value)} inputMode="numeric" placeholder="XXXX XXXX XXXX" />
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: 10 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                <Field label="Gender" value={student.gender} />
                                <Field label="Blood group" value={student.bloodGroup} />
                                <Field label="Date of birth" value={student.dob} />
                            </div>
                            <Field label="Aadhaar number" value={student.aadhaarNumber} />
                        </div>
                    )}
                </section>

                <section style={{ ...S.card, borderRadius: 24 }}>
                    <h2 style={{ ...S.h2, fontSize: 18 }}>Family details</h2>
                    {editing ? (
                        <>
                            <EditRow label="Parent name" value={form.parentName} onChange={set('parentName')} />
                            <EditRow label="Parent mobile" value={form.parentMobile} onChange={set('parentMobile')} />
                            <EditRow label="Parent email" value={form.parentEmail} onChange={set('parentEmail')} />
                            <EditRow label="Local guardian" value={form.localGuardian} onChange={set('localGuardian')} />
                            <EditRow label="Emergency contact" value={form.emergencyContact} onChange={set('emergencyContact')} />
                        </>
                    ) : (
                        <>
                            <Row label="Parent name" value={student.parentName} />
                            <Row label="Parent mobile" value={student.parentMobile} />
                            <Row label="Parent email" value={student.parentEmail} />
                            <Row label="Local guardian" value={student.localGuardian} />
                            <Row label="Emergency contact" value={student.emergencyContact} />
                        </>
                    )}
                </section>

                <section style={{ ...S.card, borderRadius: 24 }}>
                    <h2 style={{ ...S.h2, fontSize: 18 }}>Permanent address</h2>
                    {editing ? (
                        <textarea style={S.textarea} value={form.address} onChange={(e) => set('address')(e.target.value)} />
                    ) : (
                        <p style={{ margin: 0 }}>{student.address || '-'}</p>
                    )}
                </section>

                {editing && (
                    <button style={{ ...S.btn, opacity: busy ? 0.6 : 1 }} onClick={save} disabled={busy}>
                        {busy ? 'Saving...' : 'Save changes'}
                    </button>
                )}

                <section>
                    <h2 style={{ ...S.h2, fontSize: 18 }}>KYC &amp; documents</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <KycCard bg="#fdf0dd" icon={<IconDocument size={26} color="#b4492a" />} label="Aadhaar ID" onView={() => setKycOpen('aadhaar')} />
                        <KycCard bg="#dcecff" icon={<IconShield size={26} color="#1b5fa8" />} label="Student ID card" onView={() => setKycOpen('studentId')} />
                        <KycCard bg="#e7e4fb" icon={<IconUser size={26} color="#4a4ac4" />} label="Photograph" onView={() => setKycOpen('photo')} />
                        <KycCard bg="#dcf5e3" icon={<IconShield size={26} color={C.green} />} label="Medical info" onView={() => setKycOpen('medical')} />
                    </div>
                </section>

                <section>
                    <h2 style={{ ...S.h2, fontSize: 18 }}>Stay details</h2>
                    <div style={{ display: 'grid', gap: 10 }}>
                        <Field label="Tower / Room / Bed" value={`${formatTower(student.tower) || '-'} / Room ${student.room || '-'} / ${formatBed(student.bed) || '-'}`} />
                        <Field label="Agreement period" value={student.agreementStart && student.agreementEnd ? `${student.agreementStart} to ${student.agreementEnd}` : '-'} />
                        <Field label="Move-in date" value={longDate(student.moveInDate)} />
                        <Field label="Move-out date" value={longDate(student.moveOutDate)} />
                    </div>
                </section>

                <section style={{ background: '#fff', borderRadius: 20, border: `1px solid ${C.line}`, overflow: 'hidden' }}>
                    <NavRow icon={<IconCard size={18} color={C.orange} />} label="Financials" onClick={onOpenPayments} />
                    <NavRow icon={<IconWash size={18} color={C.orange} />} label="Laundry" onClick={onOpenLaundry} />
                    <NavRow icon={<IconGear size={18} color={C.orange} />} label="Settings" onClick={onOpenSettings} />
                    <NavRow icon={<IconDocument size={18} color={C.orange} />} label="Legal" onClick={onOpenLegal} />
                </section>

                <section>
                    <h2 style={{ ...S.h2, fontSize: 18 }}>Quick actions</h2>
                    <div style={{ background: '#fff', borderRadius: 20, border: `1px solid ${C.line}`, overflow: 'hidden' }}>
                        <NavRow icon={<IconDoor size={18} color={C.orange} />} label="Request room change" onClick={requestRoomChange} />
                        <NavRow icon={<IconLogOut size={18} color={C.orange} />} label="Request move-out" onClick={requestMoveOut} />
                        <NavRow icon={<IconDocument size={18} color={C.orange} />} label="Download agreement" onClick={downloadAgreement} />
                    </div>
                </section>

                <button style={{ ...S.btn, background: C.red }} onClick={onSignOut}>
                    Log out
                </button>
                <p style={{ textAlign: 'center', color: C.muted, fontSize: 12, margin: '4px 0 8px' }}>Version {APP_VERSION_NAME}</p>
            </div>

            {kycOpen === 'aadhaar' && (
                <ModalShell onClose={() => setKycOpen(null)}>
                    <ModalHeader bg="#fdf0dd" icon={<IconDocument size={24} color="#b4492a" />} title="Aadhaar ID" onClose={() => setKycOpen(null)} />
                    <div style={{ color: student.aadhaarNumber ? C.orange : C.muted, fontWeight: 700, fontSize: 13, marginTop: 4, marginLeft: 62 }}>
                        {student.aadhaarNumber ? 'PENDING' : 'NOT ADDED'}
                    </div>
                    <div style={{ marginTop: 20 }}>
                        {student.aadhaarNumber ? (
                            <>
                                <div style={{ fontSize: 15 }}>
                                    <span style={{ color: C.muted }}>Aadhaar Number </span>
                                    <b>{maskAadhaar(student.aadhaarNumber)}</b>
                                </div>
                                <p style={{ color: C.muted, fontSize: 14, marginTop: 16, lineHeight: 1.5 }}>No Aadhaar image is available from the verification provider.</p>
                            </>
                        ) : (
                            <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.5 }}>No Aadhaar number has been added yet. Tap the edit icon above to add it.</p>
                        )}
                    </div>
                </ModalShell>
            )}

            {kycOpen === 'studentId' && (
                <ModalShell onClose={() => setKycOpen(null)}>
                    <ModalHeader bg="#dcecff" icon={<IconShield size={24} color="#1b5fa8" />} title="Student ID Card" onClose={() => setKycOpen(null)} />
                    <div style={{ marginTop: 18, background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', borderRadius: 18, padding: '24px 18px', color: '#fff', textAlign: 'center' }}>
                        <div
                            aria-hidden="true"
                            style={{ width: 72, height: 72, borderRadius: '50%', margin: '0 auto', overflow: 'hidden', background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >
                            {student.photoDataUrl ? <img src={student.photoDataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <IconUser size={34} color="#fff" />}
                        </div>
                        <div style={{ fontWeight: 800, fontSize: 17, marginTop: 10, letterSpacing: 0.4, wordBreak: 'break-word' }}>{(student.name || student.username).toUpperCase()}</div>
                        <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{student.usn || '-'}</div>
                    </div>
                    <div style={{ marginTop: 18, display: 'grid', gap: 12, fontSize: 14 }}>
                        <KV label="Student ID" value={studentIdCode(student.id)} />
                        <KV label="USN Number" value={student.usn} />
                        <KV label="Course" value={student.course} />
                        <KV label="Department" value={student.course} />
                        <KV label="Academic Year" value={academicYear(student)} />
                    </div>
                </ModalShell>
            )}

            {kycOpen === 'photo' && (
                <ModalShell onClose={() => setKycOpen(null)}>
                    <ModalHeader bg="#e7e4fb" icon={<IconUser size={24} color="#4a4ac4" />} title="Photograph" onClose={() => setKycOpen(null)} />
                    <div style={{ marginTop: 20 }}>
                        {student.photoDataUrl ? (
                            <img src={student.photoDataUrl} alt="" style={{ width: '100%', borderRadius: 16, objectFit: 'cover', maxHeight: 280 }} />
                        ) : (
                            <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.5 }}>No photograph has been uploaded yet. Add one from the camera icon on your profile.</p>
                        )}
                    </div>
                </ModalShell>
            )}

            {kycOpen === 'medical' && (
                <ModalShell onClose={() => setKycOpen(null)}>
                    <ModalHeader bg="#dcf5e3" icon={<IconShield size={24} color={C.green} />} title="Medical Info" onClose={() => setKycOpen(null)} />
                    <div style={{ marginTop: 20 }}>
                        <p style={{ color: C.muted, fontSize: 14, lineHeight: 1.5 }}>No medical information has been recorded yet. Visit the hostel office to add this record.</p>
                    </div>
                </ModalShell>
            )}

            {photoMenuOpen && (
                <ModalShell onClose={() => !photoBusy && setPhotoMenuOpen(false)}>
                    <ModalHeader bg={C.orangeTint} icon={<IconCamera size={24} color={C.orange} />} title="Profile photo" onClose={() => !photoBusy && setPhotoMenuOpen(false)} />
                    <p style={{ color: C.muted, fontSize: 14, margin: '14px 0 18px', lineHeight: 1.5 }}>
                        Take a live photo using your camera or pick an existing image from your gallery.
                    </p>
                    {photoError && (
                        <div style={{ color: C.red, fontSize: 13, marginBottom: 12 }}>{photoError}</div>
                    )}
                    <div style={{ display: 'grid', gap: 10 }}>
                        <button
                            type="button"
                            disabled={photoBusy}
                            onClick={() => cameraRef.current?.click()}
                            style={{ ...S.btn, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: photoBusy ? 0.6 : 1 }}
                        >
                            <IconCamera size={18} color="#fff" />
                            {photoBusy ? 'Saving...' : 'Take photo'}
                        </button>
                        <button
                            type="button"
                            disabled={photoBusy}
                            onClick={() => fileRef.current?.click()}
                            style={{ ...S.btnOutline, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: photoBusy ? 0.6 : 1 }}
                        >
                            <IconImagePlus size={18} color={C.orange} />
                            Choose from gallery
                        </button>
                        {student.photoDataUrl && (
                            <button
                                type="button"
                                disabled={photoBusy}
                                onClick={removePhoto}
                                style={{ background: 'none', border: 'none', color: C.red, fontWeight: 600, fontSize: 14, padding: '10px 8px', cursor: 'pointer', fontFamily: 'inherit', opacity: photoBusy ? 0.6 : 1 }}
                            >
                                Remove photo
                            </button>
                        )}
                        <button
                            type="button"
                            disabled={photoBusy}
                            onClick={() => setPhotoMenuOpen(false)}
                            style={{ background: 'none', border: 'none', color: C.muted, fontWeight: 600, fontSize: 14, padding: '8px', cursor: 'pointer', fontFamily: 'inherit' }}
                        >
                            Cancel
                        </button>
                    </div>
                </ModalShell>
            )}

            {agreementOpen && (
                <ModalShell onClose={() => setAgreementOpen(false)}>
                    <ModalHeader bg={C.orangeTint} icon={<IconDocument size={22} color={C.orangeBtn} />} title="Hostel Agreement" onClose={() => setAgreementOpen(false)} />
                    <div style={{ marginTop: 12, padding: '10px 12px', background: C.bg, borderRadius: 12, border: `1px solid ${C.line}`, fontSize: 12, display: 'grid', gap: 4 }}>
                        <div><b>{student.name || student.username}</b> ({student.usn || '-'})</div>
                        <div style={{ color: C.muted }}>
                            {formatTower(student.tower) || '-'} &bull; Room {student.room || '-'} &bull; {formatBed(student.bed) || '-'}
                        </div>
                        <div style={{ color: C.muted }}>
                            Period: {student.agreementStart && student.agreementEnd ? `${longDate(student.agreementStart)} to ${longDate(student.agreementEnd)}` : student.moveInDate && student.moveOutDate ? `${longDate(student.moveInDate)} to ${longDate(student.moveOutDate)}` : 'Academic Year'}
                        </div>
                    </div>
                    <div style={{ marginTop: 14, display: 'grid', gap: 12, maxHeight: '42vh', overflowY: 'auto', paddingRight: 4 }}>
                        {AGREEMENT_SECTIONS.map((sec) => (
                            <div key={sec.title}>
                                <div style={{ fontWeight: 700, fontSize: 12.5, color: C.orange, marginBottom: 4 }}>{sec.title}</div>
                                <ul style={{ margin: 0, paddingLeft: 16, display: 'grid', gap: 4, fontSize: 12, color: '#374151', lineHeight: 1.45 }}>
                                    {sec.points.map((pt, i) => (
                                        <li key={i}>{pt}</li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: 16, display: 'grid', gap: 8 }}>
                        <button style={{ ...S.btn, opacity: agreementBusy ? 0.65 : 1 }} disabled={agreementBusy} onClick={() => void handleDownloadAgreementPdf()}>
                            {agreementBusy ? 'Preparing PDF...' : 'Download Agreement (PDF)'}
                        </button>
                    </div>
                </ModalShell>
            )}
        </div>
    );
};
