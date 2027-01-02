import React, { useEffect, useRef, useState } from 'react';
import { GatePass, ManualRoommate, Notice, NoticeCategory, PassStatus, PaymentCategory, PaymentStatus, PaymentTxn, Student } from '../types';
import { C, S, formatBed, formatTower, logStamp, shortDate, toLocalInput } from '../theme';
import {
    defaultSharingTierForTower,
    findWardenPhone,
    HOSTEL_WARDENS,
    resolveSharingTier,
    sharingOptionsForTower,
} from '../data/hostelContacts';
import {
    adminDeleteNotice,
    adminDeletePass,
    adminDeleteStudent,
    adminSaveAppConfig,
    adminSaveNotice,
    adminSaveStudent,
    adminSetStudentAutoApprove,
    adminUpdatePassStatus,
    deleteManualRoommate,
    errorMessage,
    loadAppConfig,
    loadManualRoommates,
    loadNotices,
    loadPasses,
    loadPayments,
    loadStudents,
    saveManualRoommate,
    savePaymentTxn,
    saveStudentRecord,
    subscribeToTables,
    usernameExists,
} from '../store';
import { APP_VERSION_CODE, APP_VERSION_NAME } from '../appVersion';
import { readPhotoAsDataUrl } from '../utils/readPhoto';
import { IconBack, IconCamera, IconCard, IconImagePlus, IconTrash, IconUser, IconUtensils } from './Icons';
import { StatusPill } from './Requests';

type Props = { onBack: () => void; onSignOut: () => void };
type AdminTab = 'passes' | 'students' | 'fees' | 'notices' | 'updates';
type PassFilter = 'All' | PassStatus;

const emptyForm = { name: '', tower: '', room: '', bed: '', phone: '', usn: '', course: '', moveInDate: '', moveOutDate: '', sharingTier: '', wardenName: '', username: '', password: '' };
const emptyFeeForm = { studentId: '', category: 'Hostel Fee' as PaymentCategory, label: 'Hostel Fee Payment', amount: '', status: 'Confirmed' as PaymentStatus, date: new Date().toISOString().slice(0, 10) };
const emptyNoticeForm = { title: '', body: '', category: 'General' as NoticeCategory, pinned: false };
const emptyUpdateForm = {
    minVersionCode: '1',
    latestVersionCode: String(APP_VERSION_CODE),
    latestVersionName: APP_VERSION_NAME,
    downloadUrl: 'https://github.com/Sakib-Ahamed-S/Hostel_App/releases/latest',
    updateMessage: 'A new version of My Poshtell is available. Please update to get the latest features and fixes.',
};

export const AdminPanel = ({ onBack, onSignOut }: Props) => {
    const [tab, setTab] = useState<AdminTab>('passes');
    const [passes, setPasses] = useState<GatePass[]>([]);
    const [passFilter, setPassFilter] = useState<PassFilter>('All');
    const [busyPassId, setBusyPassId] = useState<string | null>(null);
    const [passErr, setPassErr] = useState('');
    const [passNotice, setPassNotice] = useState('');
    const [students, setStudents] = useState<Student[]>([]);
    const [newAutoApprove, setNewAutoApprove] = useState(false);
    const [studentPhoto, setStudentPhoto] = useState('');
    const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
    const [editRoommates, setEditRoommates] = useState<ManualRoommate[]>([]);
    const [rmForm, setRmForm] = useState({ name: '', bed: '', phone: '', course: '' });
    const [rmBusy, setRmBusy] = useState(false);
    const studentPhotoRef = useRef<HTMLInputElement>(null);
    const studentCameraRef = useRef<HTMLInputElement>(null);
    const [busyStudentId, setBusyStudentId] = useState<string | null>(null);
    const [studentErr, setStudentErr] = useState('');
    const [studentNotice, setStudentNotice] = useState('');
    const [payments, setPayments] = useState<PaymentTxn[]>([]);
    const [notices, setNotices] = useState<Notice[]>([]);
    const [noticeForm, setNoticeForm] = useState(emptyNoticeForm);
    const [savingNotice, setSavingNotice] = useState(false);
    const [noticeErr, setNoticeErr] = useState('');
    const [noticeMsg, setNoticeMsg] = useState('');
    const [updateForm, setUpdateForm] = useState(emptyUpdateForm);
    const [savingUpdate, setSavingUpdate] = useState(false);
    const [updateErr, setUpdateErr] = useState('');
    const [updateNotice, setUpdateNotice] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');
    const [form, setForm] = useState(emptyForm);
    const [creating, setCreating] = useState(false);
    const [formErr, setFormErr] = useState('');
    const [notice, setNotice] = useState('');
    const [feeForm, setFeeForm] = useState(emptyFeeForm);
    const [editingFeeId, setEditingFeeId] = useState<string | null>(null);
    const [feeErr, setFeeErr] = useState('');
    const [feeNotice, setFeeNotice] = useState('');
    const [savingFee, setSavingFee] = useState(false);

    const refresh = async (silent = false) => {
        if (!silent) {
            setLoading(true);
            setError('');
        }
        try {
            const [p, s, pay, cfg, n] = await Promise.all([loadPasses(), loadStudents(), loadPayments(), loadAppConfig(), loadNotices()]);
            setPasses(p);
            setStudents(s.sort((a, b) => a.name.localeCompare(b.name)));
            setPayments(pay);
            setNotices(n);
            if (cfg && !silent) {
                setUpdateForm({
                    minVersionCode: String(cfg.minVersionCode),
                    latestVersionCode: String(cfg.latestVersionCode),
                    latestVersionName: cfg.latestVersionName,
                    downloadUrl: cfg.downloadUrl,
                    updateMessage: cfg.updateMessage,
                });
            }
        } catch (e) {
            if (!silent) setError(errorMessage(e));
        } finally {
            if (!silent) setLoading(false);
        }
    };

    useEffect(() => {
        refresh();
        return subscribeToTables('admin-panel-sync', ['gate_passes', 'students', 'payments', 'app_config', 'notices', 'manual_roommates'], () => {
            void refresh(true);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleBack = () => {
        if (tab !== 'passes') {
            setTab('passes');
            return;
        }
        onBack();
    };

    const updatePassStatus = async (p: GatePass, status: PassStatus) => {
        if (status === 'Cancelled' && !window.confirm(`Cancel gate pass for ${p.studentName}?`)) return;
        setPassErr('');
        setPassNotice('');
        setBusyPassId(p.id);
        try {
            const stamp = status === 'Approved' ? toLocalInput(new Date()) : null;
            const updated = await adminUpdatePassStatus(p.id, status, stamp);
            setPasses((prev) => prev.map((x) => (x.id === p.id ? updated : x)));
            setPassNotice(status === 'Approved' ? `Approved gate pass for ${p.studentName}.` : `Cancelled gate pass for ${p.studentName}.`);
        } catch (e) {
            setPassErr(errorMessage(e));
        } finally {
            setBusyPassId(null);
        }
    };

    const removePass = async (p: GatePass) => {
        if (!window.confirm(`Permanently delete gate pass for ${p.studentName}? This cannot be undone.`)) return;
        setPassErr('');
        setPassNotice('');
        setBusyPassId(p.id);
        try {
            await adminDeletePass(p.id);
            setPasses((prev) => prev.filter((x) => x.id !== p.id));
            setPassNotice(`Deleted gate pass for ${p.studentName}.`);
        } catch (e) {
            setPassErr(errorMessage(e));
        } finally {
            setBusyPassId(null);
        }
    };

    const pendingCount = passes.filter((p) => p.status === 'Pending').length;
    const filteredPasses = passes
        .filter((p) => passFilter === 'All' || p.status === passFilter)
        .filter((p) => {
            if (!query.trim()) return true;
            const q = query.trim().toLowerCase();
            return p.studentName.toLowerCase().includes(q) || p.tower.toLowerCase().includes(q) || p.room.toLowerCase().includes(q);
        });

    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

    const onStudentPhotoChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        setFormErr('');
        try {
            const dataUrl = await readPhotoAsDataUrl(file);
            setStudentPhoto(dataUrl);
        } catch (err) {
            setFormErr(errorMessage(err));
        }
    };

    const startEditStudent = (s: Student) => {
        setEditingStudentId(s.id);
        setForm({
            name: s.name || '',
            tower: s.tower || '',
            room: s.room || '',
            bed: s.bed || '',
            phone: s.phone || '',
            usn: s.usn || '',
            course: s.course || '',
            moveInDate: s.moveInDate || '',
            moveOutDate: s.moveOutDate || '',
            sharingTier: s.sharingTier || defaultSharingTierForTower(s.tower),
            wardenName: s.wardenName || '',
            username: s.username || '',
            password: '',
        });
        setNewAutoApprove(Boolean(s.autoApprove));
        setStudentPhoto(s.photoDataUrl || '');
        setRmForm({ name: '', bed: '', phone: '', course: '' });
        void loadManualRoommates(s).then(setEditRoommates).catch(() => setEditRoommates([]));
        setFormErr('');
        setNotice('');
        setStudentErr('');
        setStudentNotice('');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEditStudent = () => {
        setEditingStudentId(null);
        setForm(emptyForm);
        setNewAutoApprove(false);
        setStudentPhoto('');
        setEditRoommates([]);
        setRmForm({ name: '', bed: '', phone: '', course: '' });
        setFormErr('');
        setNotice('');
    };

    const addAdminRoommate = async () => {
        if (!editingStudentId || !rmForm.name.trim()) return;
        const owner = students.find((x) => x.id === editingStudentId);
        if (!owner) return;
        setRmBusy(true);
        try {
            const saved = await saveManualRoommate({
                id: `rm-${Date.now()}`,
                ownerStudentId: owner.id,
                tower: form.tower.trim() || owner.tower,
                room: form.room.trim() || owner.room,
                name: rmForm.name.trim(),
                bed: rmForm.bed.trim(),
                phone: rmForm.phone.trim(),
                course: rmForm.course.trim(),
                addedBy: 'admin',
            });
            setEditRoommates((prev) => [...prev, saved]);
            setRmForm({ name: '', bed: '', phone: '', course: '' });
        } finally {
            setRmBusy(false);
        }
    };

    const removeAdminRoommate = async (id: string) => {
        await deleteManualRoommate(id, editingStudentId || undefined);
        setEditRoommates((prev) => prev.filter((x) => x.id !== id));
    };

    const publishNotice = async () => {
        setNoticeErr('');
        setNoticeMsg('');
        if (!noticeForm.title.trim() || !noticeForm.body.trim()) {
            setNoticeErr('Please enter both a notice title and message.');
            return;
        }
        setSavingNotice(true);
        try {
            const saved = await adminSaveNotice({
                id: `notice-${Date.now()}`,
                title: noticeForm.title.trim(),
                body: noticeForm.body.trim(),
                category: noticeForm.category,
                pinned: noticeForm.pinned,
                createdAt: toLocalInput(new Date()),
            });
            setNotices((prev) => [saved, ...prev.filter((x) => x.id !== saved.id)]);
            setNoticeForm(emptyNoticeForm);
            setNoticeMsg('Notice published live.');
        } catch (e) {
            setNoticeErr(errorMessage(e));
        } finally {
            setSavingNotice(false);
        }
    };

    const removeNotice = async (id: string, title: string) => {
        if (!window.confirm(`Delete notice "${title}"?`)) return;
        setNoticeErr('');
        setNoticeMsg('');
        try {
            await adminDeleteNotice(id);
            setNotices((prev) => prev.filter((x) => x.id !== id));
            setNoticeMsg('Notice deleted.');
        } catch (e) {
            setNoticeErr(errorMessage(e));
        }
    };

    const submitStudentForm = async () => {
        setFormErr('');
        setNotice('');
        if (!form.name.trim() || !form.tower.trim() || !form.room.trim() || !form.username.trim()) {
            setFormErr('Please fill in name, tower, room and username.');
            return;
        }
        if (!editingStudentId && !form.password) {
            setFormErr('Please enter a password for the new login.');
            return;
        }
        if (form.password && form.password.length < 4) {
            setFormErr('Use a password at least 4 characters long.');
            return;
        }
        setCreating(true);
        try {
            const existing = editingStudentId ? students.find((x) => x.id === editingStudentId) : undefined;
            const nextUsername = form.username.trim();
            const usernameChanged = !existing || existing.username.trim().toLowerCase() !== nextUsername.toLowerCase();
            if (usernameChanged) {
                const taken = await usernameExists(nextUsername);
                if (taken) {
                    setFormErr('That username is already in use. Choose another.');
                    setCreating(false);
                    return;
                }
            }
            const id = existing ? existing.id : nextUsername.toLowerCase();
            const chosenTier = resolveSharingTier(form.tower.trim(), form.sharingTier);
            const chosenWarden = form.wardenName.trim();
            const student: Student = {
                id,
                username: nextUsername,
                password: form.password,
                name: form.name.trim(),
                tower: form.tower.trim(),
                room: form.room.trim(),
                bed: form.bed.trim(),
                phone: form.phone.trim(),
                usn: form.usn.trim(),
                course: form.course.trim(),
                gender: existing?.gender || '',
                bloodGroup: existing?.bloodGroup || '',
                dob: existing?.dob || '',
                email: existing?.email || '',
                aadhaarNumber: existing?.aadhaarNumber || '',
                parentName: existing?.parentName || '',
                parentMobile: existing?.parentMobile || '',
                parentEmail: existing?.parentEmail || '',
                localGuardian: existing?.localGuardian || '',
                emergencyContact: existing?.emergencyContact || '',
                address: existing?.address || '',
                agreementStart: existing?.agreementStart || '',
                agreementEnd: existing?.agreementEnd || '',
                moveInDate: form.moveInDate.trim(),
                moveOutDate: form.moveOutDate.trim(),
                photoDataUrl: studentPhoto,
                autoApprove: newAutoApprove,
                sharingTier: chosenTier,
                wardenName: chosenWarden,
                wardenPhone: findWardenPhone(chosenWarden),
            };
            const saved = await adminSaveStudent(student);
            setStudents((prev) =>
                [saved, ...prev.filter((x) => x.id !== saved.id)].sort((a, b) => a.name.localeCompare(b.name))
            );
            setForm(emptyForm);
            setNewAutoApprove(false);
            setStudentPhoto('');
            setEditRoommates([]);
            setEditingStudentId(null);
            if (existing) {
                setNotice(`Updated student ID for ${saved.name || saved.username} (${formatTower(saved.tower)}, Room ${saved.room}).`);
            } else {
                setNotice(`Login created. Share with the student: username "${saved.username}".${saved.autoApprove ? ' Auto-approve is ON.' : ''}`);
            }
            await refresh(true);
        } catch (e) {
            setFormErr(errorMessage(e));
        } finally {
            setCreating(false);
        }
    };

    const deleteStudent = async (student: Student) => {
        if (
            !window.confirm(
                `Permanently delete student ID "${student.name || student.username}" (@${student.username})?\n\nThis will also delete their login credentials, gate passes, fee history, complaints, laundry, and visitor passes. This cannot be undone.`
            )
        ) {
            return;
        }
        setStudentErr('');
        setStudentNotice('');
        setBusyStudentId(student.id);
        try {
            await adminDeleteStudent(student.id);
            setStudents((prev) => prev.filter((s) => s.id !== student.id));
            setPasses((prev) => prev.filter((p) => p.studentId !== student.id));
            setPayments((prev) => prev.filter((t) => t.studentId !== student.id));
            if (editingStudentId === student.id) cancelEditStudent();
            setStudentNotice(`Deleted student ID "${student.name || student.username}" (@${student.username}).`);
        } catch (e) {
            setStudentErr(errorMessage(e));
        } finally {
            setBusyStudentId(null);
        }
    };

    const toggleAutoApprove = async (student: Student) => {
        const next = !student.autoApprove;
        setStudentErr('');
        setStudentNotice('');
        setBusyStudentId(student.id);
        try {
            const updated = await adminSetStudentAutoApprove(student.id, next);
            setStudents((prev) => prev.map((s) => (s.id === student.id ? updated : s)));
            setStudentNotice(`Auto-approve turned ${next ? 'ON' : 'OFF'} for ${student.name || student.username}.`);
        } catch (e) {
            setStudentErr(errorMessage(e));
        } finally {
            setBusyStudentId(null);
        }
    };

    const resetPassword = async (student: Student) => {
        const next = window.prompt(`New password for ${student.name || student.username}:`, '');
        if (!next) return;
        if (next.length < 4) {
            window.alert('Use a password at least 4 characters long.');
            return;
        }
        try {
            await saveStudentRecord({ ...student, password: next });
            setStudentNotice(`Password updated for ${student.username}.`);
            await refresh(true);
        } catch (e) {
            window.alert(e instanceof Error ? e.message : 'Could not update the password.');
        }
    };

    const addFee = async () => {
        setFeeErr('');
        setFeeNotice('');
        const amount = Number(feeForm.amount);
        if (!feeForm.studentId) {
            setFeeErr('Choose which student this fee is for.');
            return;
        }
        if (!feeForm.label.trim() || !amount || amount <= 0) {
            setFeeErr('Enter a label and an amount greater than zero.');
            return;
        }
        setSavingFee(true);
        try {
            const txn: PaymentTxn = {
                id: editingFeeId || `pay-${Date.now()}`,
                studentId: feeForm.studentId,
                category: feeForm.category,
                label: feeForm.label.trim(),
                amount,
                status: feeForm.status,
                date: feeForm.date,
            };
            await savePaymentTxn(txn);
            const student = students.find((s) => s.id === feeForm.studentId);
            const verb = editingFeeId ? 'Updated' : 'Added';
            setFeeNotice(`${verb} ${feeForm.category} of \u20b9${amount.toLocaleString('en-IN')} for ${student?.name || student?.username || 'the student'}.`);
            setFeeForm({ ...emptyFeeForm, studentId: feeForm.studentId });
            setEditingFeeId(null);
            await refresh();
        } catch (e) {
            setFeeErr(e instanceof Error ? e.message : 'Could not save this fee.');
        } finally {
            setSavingFee(false);
        }
    };

    const startEditFee = (t: PaymentTxn) => {
        setFeeForm({ studentId: t.studentId, category: t.category, label: t.label, amount: String(t.amount), status: t.status, date: t.date });
        setEditingFeeId(t.id);
        setFeeErr('');
        setFeeNotice('');
    };

    const cancelEditFee = () => {
        setEditingFeeId(null);
        setFeeForm({ ...emptyFeeForm, studentId: feeForm.studentId });
        setFeeErr('');
        setFeeNotice('');
    };

    const saveUpdateConfig = async () => {
        setUpdateErr('');
        setUpdateNotice('');
        const minCode = Math.floor(Number(updateForm.minVersionCode));
        const latestCode = Math.floor(Number(updateForm.latestVersionCode));
        if (!minCode || minCode < 1 || !latestCode || latestCode < 1) {
            setUpdateErr('Enter valid build numbers (1 or greater).');
            return;
        }
        if (latestCode < minCode) {
            setUpdateErr('Latest build must be equal to or greater than minimum required build.');
            return;
        }
        const url = updateForm.downloadUrl.trim();
        if (!url.startsWith('https://') && !url.startsWith('http://')) {
            setUpdateErr('Download URL must start with https:// or http://');
            return;
        }
        if (
            minCode > APP_VERSION_CODE &&
            !window.confirm(`This will show a mandatory update popup on v${APP_VERSION_NAME} (build ${APP_VERSION_CODE}) and all older APKs. Continue?`)
        ) {
            return;
        }
        setSavingUpdate(true);
        try {
            const saved = await adminSaveAppConfig({
                minVersionCode: minCode,
                latestVersionCode: latestCode,
                latestVersionName: updateForm.latestVersionName.trim() || APP_VERSION_NAME,
                downloadUrl: url,
                updateMessage: updateForm.updateMessage.trim(),
            });
            setUpdateForm({
                minVersionCode: String(saved.minVersionCode),
                latestVersionCode: String(saved.latestVersionCode),
                latestVersionName: saved.latestVersionName,
                downloadUrl: saved.downloadUrl,
                updateMessage: saved.updateMessage,
            });
            setUpdateNotice('Update popup settings saved and pushed live to all APKs.');
        } catch (e) {
            setUpdateErr(errorMessage(e));
        } finally {
            setSavingUpdate(false);
        }
    };

    const feeStudentPayments = payments.filter((p) => p.studentId === feeForm.studentId).sort((a, b) => b.date.localeCompare(a.date));

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(32px + env(safe-area-inset-bottom, 0px))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={handleBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink, minWidth: 40, minHeight: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22, flex: 1 }}>Hostel admin</h1>
                <button onClick={onSignOut} style={{ background: 'none', border: 'none', color: C.orange, fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', padding: '8px 4px' }}>
                    Sign out
                </button>
            </div>

            <div style={S.pad}>
                <div className="app-chips" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
                    {(['passes', 'students', 'fees', 'notices', 'updates'] as AdminTab[]).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            style={{ flex: '1 0 auto', border: 'none', borderRadius: 999, padding: '9px 13px', fontSize: 12.5, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', background: tab === t ? C.orangeBtn : C.orangeSoft, color: tab === t ? '#fff' : '#3a2a22', whiteSpace: 'nowrap' }}
                        >
                            {t === 'passes' ? 'Passes' : t === 'students' ? 'Logins' : t === 'fees' ? 'Fees' : t === 'notices' ? 'Notices' : 'Updates'}
                        </button>
                    ))}
                </div>
            </div>

            {error && (
                <div style={{ ...S.pad, marginTop: 12 }}>
                    <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                        <span>{error}</span>
                        <button onClick={() => refresh()} style={{ border: `1px solid ${C.red}`, background: '#fff', color: C.red, borderRadius: 999, padding: '2px 12px', cursor: 'pointer', fontFamily: 'inherit' }}>
                            Retry
                        </button>
                    </div>
                </div>
            )}

            {loading ? (
                <p style={{ ...S.muted, padding: 24 }}>Loading...</p>
            ) : tab === 'passes' ? (
                <div style={{ ...S.pad, marginTop: 16, display: 'grid', gap: 14 }}>
                    <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
                        {(['All', 'Pending', 'Approved', 'Cancelled'] as PassFilter[]).map((f) => {
                            const on = passFilter === f;
                            const label = f === 'Pending' && pendingCount > 0 ? `Pending (${pendingCount})` : f;
                            return (
                                <button
                                    key={f}
                                    onClick={() => setPassFilter(f)}
                                    style={{ flex: '0 0 auto', border: 'none', borderRadius: 999, padding: '8px 16px', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer', background: on ? C.orangeBtn : C.orangeSoft, color: on ? '#fff' : '#3a2a22' }}
                                >
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                    <input style={S.input} placeholder="Search by name, tower or room" value={query} onChange={(e) => setQuery(e.target.value)} />
                    {passErr && (
                        <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                            {passErr}
                        </div>
                    )}
                    {passNotice && (
                        <div role="status" style={{ padding: '10px 12px', background: C.greenSoft, color: C.green, borderRadius: 12, fontSize: 14 }}>
                            {passNotice}
                        </div>
                    )}
                    <div style={{ fontSize: 13, color: C.muted }}>
                        {filteredPasses.length} of {passes.length} gate passes
                    </div>
                    {filteredPasses.length === 0 && <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 28 }}>No gate passes match.</div>}
                    {filteredPasses.map((p) => {
                        const isBusy = busyPassId === p.id;
                        const canApprove = p.status === 'Pending';
                        const canCancel = (p.status === 'Pending' || p.status === 'Approved') && !p.checkedInAt;
                        return (
                            <div key={p.id} style={{ ...S.card, borderRadius: 18 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, fontSize: 16, wordBreak: 'break-word' }}>{p.studentName}</div>
                                        <div style={{ color: C.muted, fontSize: 13 }}>
                                            {formatTower(p.tower)} &bull; Room {p.room}
                                        </div>
                                    </div>
                                    <StatusPill status={p.status} />
                                </div>
                                <div style={{ borderTop: `1px solid ${C.line}`, margin: '12px 0' }} />
                                <div style={{ fontSize: 14, fontWeight: 600 }}>{p.type}</div>
                                {p.destination && <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>To: {p.destination}</div>}
                                {p.reason && <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>Reason: {p.reason}</div>}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 10, fontSize: 13 }}>
                                    <div>
                                        <span style={S.muted}>Out</span>
                                        <br />
                                        {p.outAt.replace('T', ' ')}
                                    </div>
                                    <div>
                                        <span style={S.muted}>Return</span>
                                        <br />
                                        {p.returnAt.replace('T', ' ')}
                                    </div>
                                </div>
                                {p.approvedAt && <div style={{ fontSize: 12, color: C.green, marginTop: 8 }}>Approved {p.approvedAt.replace('T', ' ')}</div>}
                                {p.checkedOutAt && <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>Checked out {p.checkedOutAt.replace('T', ' ')}</div>}
                                {p.checkedInAt && <div style={{ fontSize: 12, color: C.muted }}>Checked in {p.checkedInAt.replace('T', ' ')}</div>}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.line}` }}>
                                    {canApprove && (
                                        <button
                                            onClick={() => updatePassStatus(p, 'Approved')}
                                            disabled={isBusy}
                                            style={{ flex: '1 1 auto', border: 'none', background: C.green, color: '#fff', borderRadius: 999, padding: '8px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: isBusy ? 0.6 : 1, minHeight: 38 }}
                                        >
                                            {isBusy ? 'Saving...' : 'Approve'}
                                        </button>
                                    )}
                                    {canCancel && (
                                        <button
                                            onClick={() => updatePassStatus(p, 'Cancelled')}
                                            disabled={isBusy}
                                            style={{ flex: '1 1 auto', border: `1.5px solid ${C.amber}`, background: '#fff', color: C.amber, borderRadius: 999, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: isBusy ? 0.6 : 1, minHeight: 38 }}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                    <button
                                        onClick={() => removePass(p)}
                                        disabled={isBusy}
                                        style={{ flex: '1 1 auto', border: `1.5px solid ${C.red}`, background: '#fff', color: C.red, borderRadius: 999, padding: '7px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: isBusy ? 0.6 : 1, minHeight: 38 }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : tab === 'students' ? (
                <div style={{ ...S.pad, marginTop: 16, display: 'grid', gap: 20 }}>
                    <section style={{ ...S.card, borderRadius: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <h2 style={{ ...S.h2, fontSize: 18, margin: 0 }}>{editingStudentId ? 'Edit student ID' : 'Create a student login'}</h2>
                            {editingStudentId && (
                                <button
                                    onClick={cancelEditStudent}
                                    style={{ background: 'none', border: 'none', color: C.muted, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                        <div style={{ display: 'grid', gap: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 12px', borderRadius: 14, background: C.bg, border: `1px solid ${C.line}` }}>
                                <div
                                    aria-hidden="true"
                                    style={{ width: 58, height: 58, borderRadius: '50%', background: C.orangeSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flex: '0 0 auto' }}
                                >
                                    {studentPhoto ? (
                                        <img src={studentPhoto} alt="Student preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <IconUser size={26} color="#b4492a" />
                                    )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>Student photo (optional)</div>
                                    <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Shown on student profile &amp; ID card.</div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8, alignItems: 'center' }}>
                                        <input
                                            ref={studentCameraRef}
                                            type="file"
                                            accept="image/*"
                                            capture="environment"
                                            onChange={onStudentPhotoChosen}
                                            style={{ display: 'none' }}
                                        />
                                        <input
                                            ref={studentPhotoRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={onStudentPhotoChosen}
                                            style={{ display: 'none' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => studentCameraRef.current?.click()}
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: `1.5px solid ${C.orangeBtn}`, background: C.orangeBtn, color: '#fff', borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                                        >
                                            <IconCamera size={14} color="#fff" />
                                            Take photo
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => studentPhotoRef.current?.click()}
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: `1.5px solid ${C.orangeBtn}`, background: '#fff', color: '#c2410c', borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                                        >
                                            <IconImagePlus size={14} color="#c2410c" />
                                            Gallery
                                        </button>
                                        {studentPhoto && (
                                            <button
                                                type="button"
                                                onClick={() => setStudentPhoto('')}
                                                style={{ background: 'none', border: 'none', color: C.red, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', padding: '4px 6px' }}
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={S.label}>Full name</label>
                                    <input style={S.input} value={form.name} onChange={set('name')} />
                                </div>
                                <div>
                                    <label style={S.label}>Phone</label>
                                    <input style={S.input} value={form.phone} onChange={set('phone')} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={S.label}>Tower</label>
                                    <input style={S.input} value={form.tower} onChange={set('tower')} />
                                </div>
                                <div>
                                    <label style={S.label}>Room</label>
                                    <input style={S.input} value={form.room} onChange={set('room')} />
                                </div>
                                <div>
                                    <label style={S.label}>Bed</label>
                                    <input style={S.input} value={form.bed} onChange={set('bed')} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={S.label}>USN</label>
                                    <input style={S.input} value={form.usn} onChange={set('usn')} />
                                </div>
                                <div>
                                    <label style={S.label}>Course</label>
                                    <input style={S.input} value={form.course} onChange={set('course')} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={S.label}>Move-in date</label>
                                    <input type="date" style={S.input} value={form.moveInDate} onChange={set('moveInDate')} />
                                </div>
                                <div>
                                    <label style={S.label}>Move-out date</label>
                                    <input type="date" style={S.input} value={form.moveOutDate} onChange={set('moveOutDate')} />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={S.label}>Sharing tier</label>
                                    <select
                                        style={S.input}
                                        value={resolveSharingTier(form.tower, form.sharingTier)}
                                        onChange={(e) => setForm({ ...form, sharingTier: e.target.value })}
                                    >
                                        {sharingOptionsForTower(form.tower).map((tier) => (
                                            <option key={tier} value={tier}>
                                                {tier}
                                            </option>
                                        ))}
                                    </select>
                                    <div style={{ fontSize: 10.5, color: C.muted, marginTop: 3 }}>
                                        T1: 4/3 Tier &bull; T2: 4 Tier &bull; T3: 2 Tier
                                    </div>
                                </div>
                                <div>
                                    <label style={S.label}>Assigned warden</label>
                                    <select
                                        style={S.input}
                                        value={form.wardenName}
                                        onChange={(e) => setForm({ ...form, wardenName: e.target.value })}
                                    >
                                        <option value="">Select warden...</option>
                                        {HOSTEL_WARDENS.map((w) => (
                                            <option key={w.name} value={w.name}>
                                                {w.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            {editingStudentId && (
                                <div style={{ background: C.bg, border: `1px solid ${C.line}`, borderRadius: 12, padding: 11, display: 'grid', gap: 8 }}>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: C.ink }}>
                                        Manual roommates ({editRoommates.length})
                                    </div>
                                    <div style={{ fontSize: 11, color: C.muted }}>
                                        Students sharing the same Tower &amp; Room number sync automatically. Use this only for manual additions.
                                    </div>
                                    {editRoommates.map((rm) => (
                                        <div key={rm.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: `1px solid ${C.line}`, borderRadius: 9, padding: '7px 9px' }}>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ fontWeight: 600, fontSize: 12.5 }}>{rm.name}</div>
                                                <div style={{ fontSize: 11, color: C.muted }}>
                                                    {rm.bed ? formatBed(rm.bed) : 'Bed -'}
                                                    {rm.phone ? ` • ${rm.phone}` : ''}
                                                    {rm.course ? ` • ${rm.course}` : ''}
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                aria-label={`Remove ${rm.name}`}
                                                onClick={() => void removeAdminRoommate(rm.id)}
                                                style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', background: C.redSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                            >
                                                <IconTrash size={13} color={C.red} />
                                            </button>
                                        </div>
                                    ))}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                                        <input style={{ ...S.input, minHeight: 36, fontSize: 12.5 }} value={rmForm.name} onChange={(e) => setRmForm({ ...rmForm, name: e.target.value })} placeholder="Roommate name" />
                                        <input style={{ ...S.input, minHeight: 36, fontSize: 12.5 }} value={rmForm.bed} onChange={(e) => setRmForm({ ...rmForm, bed: e.target.value })} placeholder="Bed (e.g. Bed B)" />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7 }}>
                                        <input style={{ ...S.input, minHeight: 36, fontSize: 12.5 }} value={rmForm.phone} onChange={(e) => setRmForm({ ...rmForm, phone: e.target.value })} placeholder="Phone" />
                                        <input style={{ ...S.input, minHeight: 36, fontSize: 12.5 }} value={rmForm.course} onChange={(e) => setRmForm({ ...rmForm, course: e.target.value })} placeholder="Course" />
                                    </div>
                                    <button
                                        type="button"
                                        disabled={rmBusy || !rmForm.name.trim()}
                                        onClick={() => void addAdminRoommate()}
                                        style={{ border: `1.5px solid ${C.orangeBtn}`, background: '#fff', color: C.orangeBtn, borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: rmBusy || !rmForm.name.trim() ? 0.55 : 1 }}
                                    >
                                        {rmBusy ? 'Adding...' : '+ Add manual roommate'}
                                    </button>
                                </div>
                            )}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={S.label}>Username</label>
                                    <input style={S.input} value={form.username} onChange={set('username')} autoCapitalize="none" />
                                </div>
                                <div>
                                    <label style={S.label}>{editingStudentId ? 'New password' : 'Password'}</label>
                                    <input
                                        style={S.input}
                                        value={form.password}
                                        onChange={set('password')}
                                        placeholder={editingStudentId ? 'Leave blank' : ''}
                                    />
                                </div>
                            </div>
                            <label
                                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: newAutoApprove ? C.greenSoft : C.bg, border: `1px solid ${newAutoApprove ? C.greenLine : C.line}`, cursor: 'pointer', fontSize: 14, fontWeight: 500, color: C.ink }}
                            >
                                <input
                                    type="checkbox"
                                    checked={newAutoApprove}
                                    onChange={(e) => setNewAutoApprove(e.target.checked)}
                                    style={{ width: 18, height: 18, accentColor: C.green, flex: '0 0 auto' }}
                                />
                                <span>Auto-approve gate passes (no manual approval required)</span>
                            </label>
                            {formErr && <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>{formErr}</div>}
                            {notice && <div role="status" style={{ padding: '10px 12px', background: C.greenSoft, color: C.green, borderRadius: 12, fontSize: 14 }}>{notice}</div>}
                            <button style={{ ...S.btn, opacity: creating ? 0.6 : 1 }} onClick={submitStudentForm} disabled={creating}>
                                {creating ? (editingStudentId ? 'Saving...' : 'Creating...') : editingStudentId ? 'Save changes' : 'Create login'}
                            </button>
                        </div>
                    </section>

                    <section>
                        <h2 style={{ ...S.h2, fontSize: 18 }}>Existing logins ({students.length})</h2>
                        {studentErr && (
                            <div role="alert" style={{ marginBottom: 10, padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                                {studentErr}
                            </div>
                        )}
                        {studentNotice && (
                            <div role="status" style={{ marginBottom: 10, padding: '10px 12px', background: C.greenSoft, color: C.green, borderRadius: 12, fontSize: 14 }}>
                                {studentNotice}
                            </div>
                        )}
                        <div style={{ display: 'grid', gap: 10 }}>
                            {students.map((s) => {
                                const autoOn = Boolean(s.autoApprove);
                                const isBusy = busyStudentId === s.id;
                                return (
                                    <div key={s.id} style={{ ...S.card, borderRadius: 16, borderColor: editingStudentId === s.id ? C.orangeBtn : C.line }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div aria-hidden="true" style={{ width: 44, height: 44, borderRadius: '50%', background: C.orangeSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', overflow: 'hidden' }}>
                                                {s.photoDataUrl ? (
                                                    <img src={s.photoDataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    <IconUser size={22} color="#b4492a" />
                                                )}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                                    <span style={{ fontWeight: 700, wordBreak: 'break-word' }}>{s.name || s.username}</span>
                                                    {autoOn && (
                                                        <span style={{ background: C.greenSoft, color: C.green, fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>
                                                            Auto-approve
                                                        </span>
                                                    )}
                                                </div>
                                                <div style={{ color: C.muted, fontSize: 13 }}>
                                                    {formatTower(s.tower)} &bull; Room {s.room}
                                                    {s.bed ? ` \u2022 ${formatBed(s.bed)}` : ''} &bull; @{s.username}
                                                </div>
                                                {(s.moveInDate || s.moveOutDate) && (
                                                    <div style={{ color: C.muted, fontSize: 11.5, marginTop: 2 }}>
                                                        Move-in: {s.moveInDate ? shortDate(s.moveInDate) : '—'} &bull; Move-out: {s.moveOutDate ? shortDate(s.moveOutDate) : '—'}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${C.line}` }}>
                                            <button
                                                onClick={() => toggleAutoApprove(s)}
                                                disabled={isBusy}
                                                style={{
                                                    flex: '1 1 auto',
                                                    border: `1.5px solid ${autoOn ? C.green : '#aeb1c2'}`,
                                                    background: autoOn ? C.greenSoft : '#fff',
                                                    color: autoOn ? C.green : C.muted,
                                                    borderRadius: 999,
                                                    padding: '6px 12px',
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    fontFamily: 'inherit',
                                                    opacity: isBusy ? 0.6 : 1,
                                                    minHeight: 34,
                                                }}
                                            >
                                                {isBusy ? 'Saving...' : autoOn ? 'Auto-approve: ON' : 'Auto-approve: OFF'}
                                            </button>
                                            <button
                                                onClick={() => startEditStudent(s)}
                                                disabled={isBusy}
                                                style={{ flex: '1 1 auto', border: `1.5px solid ${C.indigo}`, background: '#fff', color: C.indigo, borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: isBusy ? 0.6 : 1, minHeight: 34 }}
                                            >
                                                {editingStudentId === s.id ? 'Editing...' : 'Edit'}
                                            </button>
                                            <button
                                                onClick={() => resetPassword(s)}
                                                disabled={isBusy}
                                                style={{ flex: '1 1 auto', border: `1.5px solid ${C.orangeBtn}`, background: '#fff', color: '#c2410c', borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: isBusy ? 0.6 : 1, minHeight: 34 }}
                                            >
                                                Reset password
                                            </button>
                                            <button
                                                onClick={() => deleteStudent(s)}
                                                disabled={isBusy}
                                                style={{ flex: '1 1 auto', border: `1.5px solid ${C.red}`, background: '#fff', color: C.red, borderRadius: 999, padding: '6px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: isBusy ? 0.6 : 1, minHeight: 34 }}
                                            >
                                                Delete ID
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                            {students.length === 0 && <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 28 }}>No student logins yet.</div>}
                        </div>
                    </section>
                </div>
            ) : tab === 'fees' ? (
                <div style={{ ...S.pad, marginTop: 16, display: 'grid', gap: 20 }}>
                    <section style={{ ...S.card, borderRadius: 20 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ ...S.h2, fontSize: 18, margin: 0 }}>{editingFeeId ? 'Edit this fee' : 'Add or update a fee'}</h2>
                            {editingFeeId && (
                                <button onClick={cancelEditFee} style={{ background: 'none', border: 'none', color: C.muted, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                                    Cancel
                                </button>
                            )}
                        </div>
                        {students.length === 0 ? (
                            <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 20, marginTop: 12 }}>Create a student login first.</div>
                        ) : (
                            <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
                                <div>
                                    <label style={S.label}>Student</label>
                                    <select
                                        style={S.input}
                                        value={feeForm.studentId}
                                        onChange={(e) => setFeeForm({ ...feeForm, studentId: e.target.value })}
                                    >
                                        <option value="">Choose a student</option>
                                        {students.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.name || s.username} &middot; {formatTower(s.tower)} Room {s.room}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                    <div>
                                        <label style={S.label}>Category</label>
                                        <select
                                            style={S.input}
                                            value={feeForm.category}
                                            onChange={(e) => {
                                                const category = e.target.value as PaymentCategory;
                                                setFeeForm({ ...feeForm, category, label: category === 'Hostel Fee' ? 'Hostel Fee Payment' : 'Mess Fee Payment' });
                                            }}
                                        >
                                            <option value="Hostel Fee">Hostel Fee</option>
                                            <option value="Mess Fee">Mess Fee</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={S.label}>Status</label>
                                        <select style={S.input} value={feeForm.status} onChange={(e) => setFeeForm({ ...feeForm, status: e.target.value as PaymentStatus })}>
                                            <option value="Confirmed">Confirmed</option>
                                            <option value="Pending">Pending</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label style={S.label}>Label</label>
                                    <input style={S.input} value={feeForm.label} onChange={(e) => setFeeForm({ ...feeForm, label: e.target.value })} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                    <div>
                                        <label style={S.label}>Amount (&#8377;)</label>
                                        <input
                                            type="number"
                                            min={0}
                                            style={S.input}
                                            value={feeForm.amount}
                                            onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label style={S.label}>Date</label>
                                        <input type="date" style={S.input} value={feeForm.date} onChange={(e) => setFeeForm({ ...feeForm, date: e.target.value })} />
                                    </div>
                                </div>
                                {feeErr && <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>{feeErr}</div>}
                                {feeNotice && <div role="status" style={{ padding: '10px 12px', background: C.greenSoft, color: C.green, borderRadius: 12, fontSize: 14 }}>{feeNotice}</div>}
                                <button style={{ ...S.btn, opacity: savingFee ? 0.6 : 1 }} onClick={addFee} disabled={savingFee}>
                                    {savingFee ? 'Saving...' : editingFeeId ? 'Save changes' : 'Add fee'}
                                </button>
                            </div>
                        )}
                    </section>

                    {feeForm.studentId && (
                        <section>
                            <h2 style={{ ...S.h2, fontSize: 18 }}>Payment history for this student</h2>
                            {feeStudentPayments.length === 0 ? (
                                <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 24 }}>No payments recorded yet.</div>
                            ) : (
                                <div style={{ display: 'grid', gap: 10 }}>
                                    {feeStudentPayments.map((t) => (
                                        <div key={t.id} style={{ ...S.card, borderRadius: 16, borderColor: editingFeeId === t.id ? C.orangeBtn : C.line }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <div
                                                    aria-hidden="true"
                                                    style={{ width: 40, height: 40, borderRadius: 12, background: t.category === 'Hostel Fee' ? C.orangeSoft : C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}
                                                >
                                                    {t.category === 'Hostel Fee' ? <IconCard size={18} color={C.orange} /> : <IconUtensils size={18} color={C.green} />}
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontWeight: 700 }}>{t.label}</div>
                                                    <div style={{ color: C.muted, fontSize: 12 }}>
                                                        {t.status} &bull; {t.date}
                                                    </div>
                                                </div>
                                                <div style={{ fontWeight: 700 }}>&#8377; {t.amount.toLocaleString('en-IN')}</div>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                                                <button
                                                    onClick={() => startEditFee(t)}
                                                    style={{ border: `1.5px solid ${C.orangeBtn}`, background: '#fff', color: '#c2410c', borderRadius: 999, padding: '5px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                                                >
                                                    {editingFeeId === t.id ? 'Editing...' : 'Edit'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}
                </div>
            ) : tab === 'notices' ? (
                <div style={{ ...S.pad, marginTop: 16, display: 'grid', gap: 16 }}>
                    <section style={{ ...S.card, borderRadius: 20, display: 'grid', gap: 12 }}>
                        <div>
                            <h2 style={{ ...S.h2, fontSize: 18, margin: 0 }}>Post a notice</h2>
                            <p style={{ margin: '4px 0 0', fontSize: 12.5, color: C.muted }}>
                                Notices appear live in every student&apos;s Home Announcements and Notices screen.
                            </p>
                        </div>
                        <div>
                            <label style={S.label}>Title</label>
                            <input
                                style={S.input}
                                value={noticeForm.title}
                                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                                placeholder="e.g. Water tank cleaning tomorrow"
                            />
                        </div>
                        <div>
                            <label style={S.label}>Message</label>
                            <textarea
                                style={{ ...S.textarea, minHeight: 86 }}
                                value={noticeForm.body}
                                onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })}
                                placeholder="Write the full announcement details..."
                            />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'end' }}>
                            <div>
                                <label style={S.label}>Category</label>
                                <select
                                    style={S.input}
                                    value={noticeForm.category}
                                    onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value as NoticeCategory })}
                                >
                                    <option value="General">General</option>
                                    <option value="Urgent">Urgent</option>
                                    <option value="Maintenance">Maintenance</option>
                                    <option value="Event">Event</option>
                                    <option value="Mess">Mess</option>
                                </select>
                            </div>
                            <label
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    minHeight: 42,
                                    padding: '0 12px',
                                    borderRadius: 11,
                                    background: noticeForm.pinned ? C.orangeTint : C.bg,
                                    border: `1px solid ${noticeForm.pinned ? C.orangeBtn : C.line}`,
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={noticeForm.pinned}
                                    onChange={(e) => setNoticeForm({ ...noticeForm, pinned: e.target.checked })}
                                    style={{ width: 16, height: 16, accentColor: C.orangeBtn }}
                                />
                                Pin to top
                            </label>
                        </div>
                        {noticeErr && <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 13 }}>{noticeErr}</div>}
                        {noticeMsg && <div role="status" style={{ padding: '10px 12px', background: C.greenSoft, color: C.green, borderRadius: 12, fontSize: 13 }}>{noticeMsg}</div>}
                        <button style={{ ...S.btn, opacity: savingNotice ? 0.6 : 1 }} disabled={savingNotice} onClick={() => void publishNotice()}>
                            {savingNotice ? 'Publishing...' : 'Publish notice'}
                        </button>
                    </section>

                    <section>
                        <h2 style={{ ...S.h2, fontSize: 17 }}>Published notices ({notices.length})</h2>
                        {notices.length === 0 ? (
                            <div style={{ ...S.card, textAlign: 'center', color: C.muted, padding: 26 }}>
                                No notices posted yet. Students see the default empty notice screen.
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: 10 }}>
                                {notices.map((n) => (
                                    <div key={n.id} style={{ ...S.card, borderRadius: 16, display: 'grid', gap: 6 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                                            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                                                <span style={{ background: C.orangeTint, color: C.orangeBtn, fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>
                                                    {n.category}
                                                </span>
                                                {n.pinned && (
                                                    <span style={{ background: C.indigoSoft, color: C.indigo, fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 999 }}>
                                                        Pinned
                                                    </span>
                                                )}
                                            </div>
                                            <button
                                                type="button"
                                                aria-label={`Delete ${n.title}`}
                                                onClick={() => void removeNotice(n.id, n.title)}
                                                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, border: 'none', background: C.redSoft, color: C.red, borderRadius: 999, padding: '4px 10px', fontSize: 11.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}
                                            >
                                                <IconTrash size={12} color={C.red} />
                                                Delete
                                            </button>
                                        </div>
                                        <div style={{ fontWeight: 700, fontSize: 14 }}>{n.title}</div>
                                        <div style={{ fontSize: 12.5, color: C.muted, whiteSpace: 'pre-wrap' }}>{n.body}</div>
                                        <div style={{ fontSize: 10.5, color: '#9ca3af' }}>{logStamp(n.createdAt)}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            ) : (
                <div style={{ ...S.pad, marginTop: 16, display: 'grid', gap: 16 }}>
                    <section style={{ ...S.card, borderRadius: 20, display: 'grid', gap: 14 }}>
                        <div>
                            <h2 style={{ ...S.h2, fontSize: 18, margin: 0 }}>Android app update popup</h2>
                            <p style={{ margin: '4px 0 0', fontSize: 13, color: C.muted }}>
                                Push an optional or mandatory update popup live to installed Android APKs. Web &amp; iPhone PWA users auto-update on reload.
                            </p>
                        </div>

                        <div style={{ padding: '10px 12px', borderRadius: 12, background: C.orangeTint, border: `1px solid ${C.orangeSoft}`, fontSize: 13, color: '#6b4328' }}>
                            Current app build: <b>v{APP_VERSION_NAME} (build {APP_VERSION_CODE})</b>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <div>
                                <label style={S.label}>Min required build</label>
                                <input
                                    type="number"
                                    min={1}
                                    style={S.input}
                                    value={updateForm.minVersionCode}
                                    onChange={(e) => setUpdateForm({ ...updateForm, minVersionCode: e.target.value })}
                                />
                                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Below = mandatory</div>
                            </div>
                            <div>
                                <label style={S.label}>Latest build</label>
                                <input
                                    type="number"
                                    min={1}
                                    style={S.input}
                                    value={updateForm.latestVersionCode}
                                    onChange={(e) => setUpdateForm({ ...updateForm, latestVersionCode: e.target.value })}
                                />
                                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Below = optional</div>
                            </div>
                        </div>

                        <div>
                            <label style={S.label}>Latest version name</label>
                            <input
                                style={S.input}
                                value={updateForm.latestVersionName}
                                onChange={(e) => setUpdateForm({ ...updateForm, latestVersionName: e.target.value })}
                                placeholder="e.g. 1.1.5"
                            />
                        </div>

                        <div>
                            <label style={S.label}>APK download URL</label>
                            <input
                                style={S.input}
                                value={updateForm.downloadUrl}
                                onChange={(e) => setUpdateForm({ ...updateForm, downloadUrl: e.target.value })}
                                placeholder="https://github.com/Sakib-Ahamed-S/Hostel_App/releases/latest"
                            />
                        </div>

                        <div>
                            <label style={S.label}>Popup message</label>
                            <textarea
                                style={{ ...S.textarea, minHeight: 84 }}
                                value={updateForm.updateMessage}
                                onChange={(e) => setUpdateForm({ ...updateForm, updateMessage: e.target.value })}
                            />
                        </div>

                        <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5, background: C.bg, padding: '10px 12px', borderRadius: 12 }}>
                            Builds below <b>{Math.max(1, Math.floor(Number(updateForm.minVersionCode) || 1))}</b> see a <b>mandatory</b> blocking popup (no Later button).
                            Builds below <b>{Math.max(1, Math.floor(Number(updateForm.latestVersionCode) || 1))}</b> see an <b>optional</b> popup.
                        </div>

                        {updateErr && (
                            <div role="alert" style={{ padding: '10px 12px', background: C.redSoft, color: C.red, borderRadius: 12, fontSize: 14 }}>
                                {updateErr}
                            </div>
                        )}
                        {updateNotice && (
                            <div role="status" style={{ padding: '10px 12px', background: C.greenSoft, color: C.green, borderRadius: 12, fontSize: 14 }}>
                                {updateNotice}
                            </div>
                        )}

                        <button style={{ ...S.btn, opacity: savingUpdate ? 0.6 : 1 }} onClick={saveUpdateConfig} disabled={savingUpdate}>
                            {savingUpdate ? 'Saving...' : 'Save & push update settings'}
                        </button>
                    </section>
                </div>
            )}
        </div>
    );
};
