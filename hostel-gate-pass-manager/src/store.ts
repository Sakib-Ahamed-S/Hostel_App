import {
    AppConfig,
    Complaint,
    ComplaintCategory,
    ComplaintStatus,
    GatePass,
    LaundryRequest,
    LaundryStatus,
    ManualRoommate,
    Notice,
    NoticeCategory,
    PassStatus,
    PassType,
    PaymentCategory,
    PaymentStatus,
    PaymentTxn,
    SimpleRequest,
    SimpleRequestKind,
    SosAlert,
    Student,
    VisitorIdProof,
    VisitorPass,
    VisitorPassStatus,
    VisitorRelationship,
} from './types';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

// Supabase-backed data layer.
// Every table in this file syncs across all devices (student phones, warden
// tablets, admin laptops). Only the current device's signed-in student ID is
// remembered in localStorage, and the short-lived admin session token is kept
// in memory/sessionStorage.
//
// Database schema & RPC setup: see supabase/schema.sql

const TABLE_PASSES = 'gate_passes';
const TABLE_STUDENTS = 'students';
const TABLE_PAYMENTS = 'payments';
const TABLE_LAUNDRY = 'laundry_requests';
const TABLE_REQUESTS = 'simple_requests';
const TABLE_COMPLAINTS = 'complaints';
const TABLE_VISITORS = 'visitor_passes';

const SESSION_KEY = 'hostel-student-id';
const ADMIN_TOKEN_KEY = 'hostel-admin-token';

let inMemoryAdminToken: string | null = null;

function getAdminToken(): string | null {
    if (inMemoryAdminToken) return inMemoryAdminToken;
    try {
        inMemoryAdminToken = window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
        return inMemoryAdminToken;
    } catch {
        return null;
    }
}

function setAdminToken(token: string | null): void {
    inMemoryAdminToken = token;
    try {
        if (token) window.sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
        else window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
        /* sessionStorage unavailable — token still kept in memory */
    }
}

export function errorMessage(e: unknown): string {
    if (e instanceof Error && e.message) return e.message;
    if (e && typeof e === 'object' && 'message' in e) {
        const msg = (e as { message?: unknown }).message;
        const code = 'code' in e ? String((e as { code?: unknown }).code || '') : '';
        if (code === '23505') return 'That username or record already exists. Choose another.';
        if (code === 'PGRST202' && typeof msg === 'string' && msg.includes('admin_delete_student')) {
            return 'Run supabase/add_admin_delete_student.sql in your Supabase SQL Editor to enable deleting student IDs.';
        }
        if (code === 'PGRST202' && typeof msg === 'string' && msg.includes('admin_update_app_config')) {
            return 'Run supabase/add_app_config.sql in your Supabase SQL Editor to enable App Updates.';
        }
        if (code === 'PGRST202' && typeof msg === 'string' && msg.includes('admin_set_student_auto_approve')) {
            return 'Run supabase/add_auto_approve.sql in your Supabase SQL Editor to enable Auto-approve.';
        }
        if (code === 'PGRST202' && typeof msg === 'string' && msg.includes('admin_')) {
            return 'Run supabase/update_admin_pass_actions.sql in your Supabase SQL Editor to enable Approve, Cancel, and Delete.';
        }
        if (typeof msg === 'string' && msg.trim()) return msg;
    }
    return 'Something went wrong. Please try again.';
}

function throwIfError(error: unknown): void {
    if (error) {
        throw new Error(errorMessage(error));
    }
}

// ---- Row types & mappers (snake_case DB <-> camelCase TS) ----

type StudentRow = {
    id: string;
    username: string;
    name: string;
    tower: string;
    room: string;
    bed: string;
    phone: string;
    usn: string;
    course: string;
    gender: string;
    blood_group: string;
    dob: string;
    email: string;
    aadhaar_number: string;
    parent_name: string;
    parent_mobile: string;
    parent_email: string;
    local_guardian: string;
    emergency_contact: string;
    address: string;
    agreement_start: string;
    agreement_end: string;
    move_in_date: string;
    move_out_date: string;
    photo_data_url: string;
    auto_approve?: boolean;
    sharing_tier?: string;
    warden_name?: string;
    warden_phone?: string;
};

type GatePassRow = {
    id: string;
    student_id: string;
    student_name: string;
    tower: string;
    room: string;
    type: PassType;
    destination: string;
    reason: string;
    emergency_contact: string;
    out_at: string;
    return_at: string;
    status: PassStatus;
    created_at: string;
    approved_at: string | null;
    checked_out_at: string | null;
    checked_in_at: string | null;
};

type PaymentRow = {
    id: string;
    student_id: string;
    category: PaymentCategory;
    label: string;
    amount: number | string;
    status: PaymentStatus;
    date: string;
};

type LaundryRow = {
    id: string;
    student_id: string;
    items: string;
    bag_count: number;
    requested_at: string;
    status: LaundryStatus;
};

type SimpleRequestRow = {
    id: string;
    student_id: string;
    kind: SimpleRequestKind;
    details: string;
    created_at: string;
    status: 'Submitted' | 'Reviewed';
};

type ComplaintRow = {
    id: string;
    ref: string;
    student_id: string;
    tower: string;
    room: string;
    bed: string;
    category: ComplaintCategory;
    description: string;
    status: ComplaintStatus;
    created_at: string;
};

type VisitorPassRow = {
    id: string;
    student_id: string;
    visitor_name: string;
    relationship: VisitorRelationship;
    visitor_mobile: string;
    id_proof_type: VisitorIdProof;
    id_proof_number: string;
    out_at: string;
    visitor_count: number;
    purpose: string;
    photo_data_url: string;
    status: VisitorPassStatus;
    created_at: string;
};

function fromStudentRow(r: StudentRow): Student {
    return {
        id: r.id,
        username: r.username,
        // Password hashes are never returned to the browser.
        password: '',
        name: r.name || '',
        tower: r.tower || '',
        room: r.room || '',
        bed: r.bed || '',
        phone: r.phone || '',
        usn: r.usn || '',
        course: r.course || '',
        gender: r.gender || '',
        bloodGroup: r.blood_group || '',
        dob: r.dob || '',
        email: r.email || '',
        aadhaarNumber: r.aadhaar_number || '',
        parentName: r.parent_name || '',
        parentMobile: r.parent_mobile || '',
        parentEmail: r.parent_email || '',
        localGuardian: r.local_guardian || '',
        emergencyContact: r.emergency_contact || '',
        address: r.address || '',
        agreementStart: r.agreement_start || '',
        agreementEnd: r.agreement_end || '',
        moveInDate: r.move_in_date || '',
        moveOutDate: r.move_out_date || '',
        photoDataUrl: r.photo_data_url || '',
        autoApprove: Boolean(r.auto_approve),
        sharingTier: r.sharing_tier || '',
        wardenName: r.warden_name || '',
        wardenPhone: r.warden_phone || '',
    };
}

function fromGatePassRow(r: GatePassRow): GatePass {
    return {
        id: r.id,
        studentId: r.student_id,
        studentName: r.student_name,
        tower: r.tower || '',
        room: r.room || '',
        type: r.type,
        destination: r.destination || '',
        reason: r.reason || '',
        emergencyContact: r.emergency_contact || '',
        outAt: r.out_at,
        returnAt: r.return_at,
        status: r.status,
        createdAt: r.created_at,
        approvedAt: r.approved_at ?? undefined,
        checkedOutAt: r.checked_out_at ?? undefined,
        checkedInAt: r.checked_in_at ?? undefined,
    };
}

function toGatePassRow(p: GatePass): GatePassRow {
    return {
        id: p.id,
        student_id: p.studentId,
        student_name: p.studentName,
        tower: p.tower || '',
        room: p.room || '',
        type: p.type,
        destination: p.destination || '',
        reason: p.reason || '',
        emergency_contact: p.emergencyContact || '',
        out_at: p.outAt,
        return_at: p.returnAt,
        status: p.status,
        created_at: p.createdAt,
        approved_at: p.approvedAt ?? null,
        checked_out_at: p.checkedOutAt ?? null,
        checked_in_at: p.checkedInAt ?? null,
    };
}

function fromPaymentRow(r: PaymentRow): PaymentTxn {
    return {
        id: r.id,
        studentId: r.student_id,
        category: r.category,
        label: r.label,
        amount: Number(r.amount),
        status: r.status,
        date: r.date,
    };
}

function fromLaundryRow(r: LaundryRow): LaundryRequest {
    return {
        id: r.id,
        studentId: r.student_id,
        items: r.items,
        bagCount: Number(r.bag_count),
        requestedAt: r.requested_at,
        status: r.status,
    };
}

function fromSimpleRequestRow(r: SimpleRequestRow): SimpleRequest {
    return {
        id: r.id,
        studentId: r.student_id,
        kind: r.kind,
        details: r.details,
        createdAt: r.created_at,
        status: r.status,
    };
}

function fromComplaintRow(r: ComplaintRow): Complaint {
    return {
        id: r.id,
        ref: r.ref,
        studentId: r.student_id,
        tower: r.tower || '',
        room: r.room || '',
        bed: r.bed || '',
        category: r.category,
        description: r.description,
        status: r.status,
        createdAt: r.created_at,
    };
}

function fromVisitorRow(r: VisitorPassRow): VisitorPass {
    return {
        id: r.id,
        studentId: r.student_id,
        visitorName: r.visitor_name,
        relationship: r.relationship,
        visitorMobile: r.visitor_mobile,
        idProofType: r.id_proof_type,
        idProofNumber: r.id_proof_number || '',
        outAt: r.out_at,
        visitorCount: Number(r.visitor_count),
        purpose: r.purpose || '',
        photoDataUrl: r.photo_data_url || '',
        status: r.status,
        createdAt: r.created_at,
    };
}

// ---- Admin auth (verified server-side with bcrypt via Supabase RPC) ----

export async function verifyAdminLogin(username: string, password: string): Promise<boolean> {
    const sb = getSupabaseClient();
    const { data, error } = await sb.rpc('verify_admin_login', {
        p_username: username.trim(),
        p_password: password,
    });
    throwIfError(error);
    const result = data as { ok?: boolean; token?: string | null } | null;
    if (result?.ok && result.token) {
        setAdminToken(result.token);
        return true;
    }
    setAdminToken(null);
    return false;
}

export function hasAdminSession(): boolean {
    return Boolean(getAdminToken());
}

export async function adminSignOut(): Promise<void> {
    const token = getAdminToken();
    setAdminToken(null);
    if (!token || !isSupabaseConfigured) return;
    try {
        const sb = getSupabaseClient();
        await sb.rpc('admin_logout', { p_admin_token: token });
    } catch {
        /* ignore network errors on sign-out — local token is already cleared */
    }
}

// ---- Gate passes (synced across every student and the admin panel) ----

export async function loadPasses(): Promise<GatePass[]> {
    const sb = getSupabaseClient();
    const { data, error } = await sb
        .from(TABLE_PASSES)
        .select('*')
        .order('created_at', { ascending: false });
    throwIfError(error);
    return ((data as GatePassRow[]) || []).map(fromGatePassRow);
}

export async function savePass(p: GatePass): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from(TABLE_PASSES).upsert(toGatePassRow(p), { onConflict: 'id' });
    throwIfError(error);
}

export async function adminUpdatePassStatus(
    passId: string,
    status: PassStatus,
    approvedAt?: string | null
): Promise<GatePass> {
    const sb = getSupabaseClient();
    const token = getAdminToken();
    const { data, error } = await sb.rpc('admin_update_pass_status', {
        p_admin_token: token,
        p_pass_id: passId,
        p_status: status,
        p_approved_at: approvedAt ?? null,
    });
    throwIfError(error);
    return fromGatePassRow(data as GatePassRow);
}

export async function adminDeletePass(passId: string): Promise<void> {
    const sb = getSupabaseClient();
    const token = getAdminToken();
    const { error } = await sb.rpc('admin_delete_pass', {
        p_admin_token: token,
        p_pass_id: passId,
    });
    throwIfError(error);
}

// ---- Student accounts (created / password-reset by admin, self-profile editable) ----

export async function loadStudents(): Promise<Student[]> {
    const sb = getSupabaseClient();
    const { data, error } = await sb.from(TABLE_STUDENTS).select('*').order('name', { ascending: true });
    throwIfError(error);
    return ((data as StudentRow[]) || []).map(fromStudentRow);
}

export async function loadStudentById(id: string): Promise<Student | null> {
    const sb = getSupabaseClient();
    const { data, error } = await sb
        .from(TABLE_STUDENTS)
        .select('*')
        .eq('id', id.trim().toLowerCase())
        .maybeSingle();
    throwIfError(error);
    return data ? fromStudentRow(data as StudentRow) : null;
}

export async function saveStudentRecord(s: Student): Promise<void> {
    const sb = getSupabaseClient();
    // If a password is supplied (admin create login or admin reset password),
    // call the admin-protected RPC which hashes the password with bcrypt in Postgres.
    if (s.password) {
        const token = getAdminToken();
        const { password, ...profile } = s;
        const { error } = await sb.rpc('admin_save_student', {
            p_admin_token: token,
            p_student: profile,
            p_password: password,
        });
        throwIfError(error);
        return;
    }

    // Profile-only update (name, phone, KYC details, photo) — never touches credentials or auto-approve.
    const { password: _unused, autoApprove: _unusedAuto, ...profile } = s;
    const { error } = await sb.rpc('update_student_profile', {
        p_student: profile,
    });
    throwIfError(error);
}

export async function adminSetStudentAutoApprove(studentId: string, autoApprove: boolean): Promise<Student> {
    const sb = getSupabaseClient();
    const token = getAdminToken();
    const { data, error } = await sb.rpc('admin_set_student_auto_approve', {
        p_admin_token: token,
        p_student_id: studentId.trim().toLowerCase(),
        p_auto_approve: autoApprove,
    });
    throwIfError(error);
    return fromStudentRow(data as StudentRow);
}

export async function adminSaveStudent(s: Student): Promise<Student> {
    const sb = getSupabaseClient();
    const token = getAdminToken();
    const { password, ...profile } = s;
    const { data, error } = await sb.rpc('admin_save_student', {
        p_admin_token: token,
        p_student: profile,
        p_password: password ? password : null,
    });
    throwIfError(error);
    return fromStudentRow(data as StudentRow);
}

export async function adminDeleteStudent(studentId: string): Promise<void> {
    const sb = getSupabaseClient();
    const token = getAdminToken();
    const { error } = await sb.rpc('admin_delete_student', {
        p_admin_token: token,
        p_student_id: studentId.trim().toLowerCase(),
    });
    throwIfError(error);
}

export async function findStudent(username: string, password: string): Promise<Student | null> {
    const sb = getSupabaseClient();
    const { data, error } = await sb.rpc('verify_student_login', {
        p_username: username.trim(),
        p_password: password,
    });
    throwIfError(error);
    const rows = (data as StudentRow[]) || [];
    return rows.length > 0 ? fromStudentRow(rows[0]) : null;
}

export async function usernameExists(username: string): Promise<boolean> {
    const sb = getSupabaseClient();
    const { data, error } = await sb.rpc('student_username_exists', {
        p_username: username.trim(),
    });
    throwIfError(error);
    return Boolean(data);
}

export async function changeStudentPassword(
    studentId: string,
    oldPassword: string,
    newPassword: string
): Promise<boolean> {
    const sb = getSupabaseClient();
    const { data, error } = await sb.rpc('change_student_password', {
        p_student_id: studentId.trim().toLowerCase(),
        p_old_password: oldPassword,
        p_new_password: newPassword,
    });
    throwIfError(error);
    return Boolean(data);
}

// ---- Payments ----

export async function loadPayments(): Promise<PaymentTxn[]> {
    const sb = getSupabaseClient();
    const { data, error } = await sb.from(TABLE_PAYMENTS).select('*').order('date', { ascending: false });
    throwIfError(error);
    return ((data as PaymentRow[]) || []).map(fromPaymentRow);
}

export async function savePaymentTxn(p: PaymentTxn): Promise<void> {
    const sb = getSupabaseClient();
    const token = getAdminToken();
    const { error } = await sb.rpc('admin_save_payment', {
        p_admin_token: token,
        p_payment: p,
    });
    throwIfError(error);
}

// ---- Laundry ----

export async function loadLaundry(): Promise<LaundryRequest[]> {
    const sb = getSupabaseClient();
    const { data, error } = await sb
        .from(TABLE_LAUNDRY)
        .select('*')
        .order('requested_at', { ascending: false });
    throwIfError(error);
    return ((data as LaundryRow[]) || []).map(fromLaundryRow);
}

export async function saveLaundryRequest(r: LaundryRequest): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from(TABLE_LAUNDRY).upsert(
        {
            id: r.id,
            student_id: r.studentId,
            items: r.items,
            bag_count: r.bagCount,
            requested_at: r.requestedAt,
            status: r.status,
        },
        { onConflict: 'id' }
    );
    throwIfError(error);
}

// ---- Room change / move-out requests ----

export async function loadSimpleRequests(): Promise<SimpleRequest[]> {
    const sb = getSupabaseClient();
    const { data, error } = await sb
        .from(TABLE_REQUESTS)
        .select('*')
        .order('created_at', { ascending: false });
    throwIfError(error);
    return ((data as SimpleRequestRow[]) || []).map(fromSimpleRequestRow);
}

export async function saveSimpleRequest(r: SimpleRequest): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from(TABLE_REQUESTS).upsert(
        {
            id: r.id,
            student_id: r.studentId,
            kind: r.kind,
            details: r.details,
            created_at: r.createdAt,
            status: r.status,
        },
        { onConflict: 'id' }
    );
    throwIfError(error);
}

// ---- Complaints ----

export async function loadComplaints(): Promise<Complaint[]> {
    const sb = getSupabaseClient();
    const { data, error } = await sb
        .from(TABLE_COMPLAINTS)
        .select('*')
        .order('created_at', { ascending: false });
    throwIfError(error);
    return ((data as ComplaintRow[]) || []).map(fromComplaintRow);
}

export async function saveComplaint(c: Complaint): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from(TABLE_COMPLAINTS).upsert(
        {
            id: c.id,
            ref: c.ref,
            student_id: c.studentId,
            tower: c.tower || '',
            room: c.room || '',
            bed: c.bed || '',
            category: c.category,
            description: c.description,
            status: c.status,
            created_at: c.createdAt,
        },
        { onConflict: 'id' }
    );
    throwIfError(error);
}

// ---- Visitor passes ----

export async function loadVisitorPasses(): Promise<VisitorPass[]> {
    const sb = getSupabaseClient();
    const { data, error } = await sb
        .from(TABLE_VISITORS)
        .select('*')
        .order('created_at', { ascending: false });
    throwIfError(error);
    return ((data as VisitorPassRow[]) || []).map(fromVisitorRow);
}

export async function saveVisitorPass(v: VisitorPass): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from(TABLE_VISITORS).upsert(
        {
            id: v.id,
            student_id: v.studentId,
            visitor_name: v.visitorName,
            relationship: v.relationship,
            visitor_mobile: v.visitorMobile,
            id_proof_type: v.idProofType,
            id_proof_number: v.idProofNumber || '',
            out_at: v.outAt,
            visitor_count: v.visitorCount,
            purpose: v.purpose || '',
            photo_data_url: v.photoDataUrl || '',
            status: v.status,
            created_at: v.createdAt,
        },
        { onConflict: 'id' }
    );
    throwIfError(error);
}

// ---- Realtime sync helper ----

export function subscribeToTables(
    channelName: string,
    tables: string[],
    onChange: () => void
): () => void {
    if (!isSupabaseConfigured) return () => {};
    try {
        const sb = getSupabaseClient();
        let channel = sb.channel(channelName);
        for (const table of tables) {
            channel = channel.on(
                'postgres_changes',
                { event: '*', schema: 'public', table },
                () => onChange()
            );
        }
        channel.subscribe();
        return () => {
            sb.removeChannel(channel);
        };
    } catch {
        return () => {};
    }
}

// ---- App update config (mandatory / optional Android APK popup) ----

type AppConfigRow = {
    id: string;
    min_version_code: number;
    latest_version_code: number;
    latest_version_name: string;
    download_url: string;
    update_message: string;
};

function fromAppConfigRow(r: AppConfigRow): AppConfig {
    return {
        id: r.id,
        minVersionCode: Number(r.min_version_code) || 1,
        latestVersionCode: Number(r.latest_version_code) || 1,
        latestVersionName: r.latest_version_name || '',
        downloadUrl: r.download_url || 'https://github.com/Sakib-Ahamed-S/Hostel_App/releases/latest',
        updateMessage: r.update_message || 'A new version of My Poshtell is available. Please update to continue.',
    };
}

export async function loadAppConfig(): Promise<AppConfig | null> {
    if (!isSupabaseConfigured) return null;
    try {
        const sb = getSupabaseClient();
        const { data, error } = await sb
            .from('app_config')
            .select('*')
            .eq('id', 'android')
            .maybeSingle();
        // Return null gracefully if app_config table hasn't been created yet.
        if (error || !data) return null;
        return fromAppConfigRow(data as AppConfigRow);
    } catch {
        return null;
    }
}

export async function adminSaveAppConfig(cfg: Omit<AppConfig, 'id'>): Promise<AppConfig> {
    const sb = getSupabaseClient();
    const token = getAdminToken();
    const { data, error } = await sb.rpc('admin_update_app_config', {
        p_admin_token: token,
        p_min_version_code: Math.max(1, Math.floor(Number(cfg.minVersionCode) || 1)),
        p_latest_version_code: Math.max(1, Math.floor(Number(cfg.latestVersionCode) || 1)),
        p_latest_version_name: cfg.latestVersionName.trim(),
        p_download_url: cfg.downloadUrl.trim(),
        p_update_message: cfg.updateMessage.trim(),
    });
    throwIfError(error);
    return fromAppConfigRow(data as AppConfigRow);
}

// ---- Session (which student is signed in on this device) ----

export function loadSessionStudentId(): string | null {
    try {
        return window.localStorage.getItem(SESSION_KEY);
    } catch {
        return null;
    }
}

export function saveSessionStudentId(id: string | null): void {
    try {
        if (id) window.localStorage.setItem(SESSION_KEY, id);
        else window.localStorage.removeItem(SESSION_KEY);
    } catch {
        /* storage unavailable: student signs in again next time */
    }
}

// ---- Manual roommates (added by admin or student; supplements auto-matching by Tower + Room) ----

const LOCAL_ROOMMATES_KEY = 'hostel-manual-roommates';

type ManualRoommateRow = {
    id: string;
    owner_student_id: string;
    tower: string;
    room: string;
    name: string;
    bed: string;
    phone: string;
    course: string;
    added_by: 'admin' | 'student';
    created_at?: string;
};

function fromManualRoommateRow(r: ManualRoommateRow): ManualRoommate {
    return {
        id: r.id,
        ownerStudentId: r.owner_student_id,
        tower: r.tower || '',
        room: r.room || '',
        name: r.name || '',
        bed: r.bed || '',
        phone: r.phone || '',
        course: r.course || '',
        addedBy: r.added_by === 'admin' ? 'admin' : 'student',
        createdAt: r.created_at,
    };
}

function readLocalRoommates(): ManualRoommate[] {
    try {
        const raw = window.localStorage.getItem(LOCAL_ROOMMATES_KEY);
        return raw ? (JSON.parse(raw) as ManualRoommate[]) : [];
    } catch {
        return [];
    }
}

function writeLocalRoommates(list: ManualRoommate[]): void {
    try {
        window.localStorage.setItem(LOCAL_ROOMMATES_KEY, JSON.stringify(list));
    } catch {
        /* ignore */
    }
}

export async function loadManualRoommates(student: Pick<Student, 'id' | 'tower' | 'room'>): Promise<ManualRoommate[]> {
    if (isSupabaseConfigured) {
        try {
            const sb = getSupabaseClient();
            const { data, error } = await sb
                .from('manual_roommates')
                .select('*')
                .eq('owner_student_id', student.id.trim().toLowerCase())
                .order('created_at', { ascending: true });
            if (!error && data) {
                return (data as ManualRoommateRow[]).map(fromManualRoommateRow);
            }
        } catch {
            /* fall back to local cache if migration hasn't been run yet */
        }
    }
    const owner = student.id.trim().toLowerCase();
    return readLocalRoommates().filter((r) => r.ownerStudentId.trim().toLowerCase() === owner);
}

export async function saveManualRoommate(r: ManualRoommate): Promise<ManualRoommate> {
    const clean: ManualRoommate = {
        ...r,
        ownerStudentId: r.ownerStudentId.trim().toLowerCase(),
        name: r.name.trim(),
        tower: r.tower.trim(),
        room: r.room.trim(),
        bed: r.bed.trim(),
        phone: r.phone.trim(),
        course: r.course.trim(),
    };
    if (isSupabaseConfigured) {
        try {
            const sb = getSupabaseClient();
            const { data, error } = await sb
                .from('manual_roommates')
                .upsert(
                    {
                        id: clean.id,
                        owner_student_id: clean.ownerStudentId,
                        tower: clean.tower,
                        room: clean.room,
                        name: clean.name,
                        bed: clean.bed,
                        phone: clean.phone,
                        course: clean.course,
                        added_by: clean.addedBy,
                    },
                    { onConflict: 'id' }
                )
                .select('*')
                .single();
            if (!error && data) {
                return fromManualRoommateRow(data as ManualRoommateRow);
            }
        } catch {
            /* fallback below */
        }
    }
    const next = [...readLocalRoommates().filter((x) => x.id !== clean.id), clean];
    writeLocalRoommates(next);
    return clean;
}

export async function deleteManualRoommate(id: string, ownerStudentId?: string): Promise<void> {
    if (isSupabaseConfigured) {
        try {
            const sb = getSupabaseClient();
            await sb.from('manual_roommates').delete().eq('id', id);
        } catch {
            /* fallback below */
        }
    }
    const next = readLocalRoommates().filter((x) => {
        if (x.id !== id) return true;
        if (ownerStudentId && x.ownerStudentId.trim().toLowerCase() !== ownerStudentId.trim().toLowerCase()) return true;
        return false;
    });
    writeLocalRoommates(next);
}

// ---- Notices (admin posts & deletes; ZERO demo notices by default) ----

const LOCAL_NOTICES_KEY = 'hostel-notices-local';

type NoticeRow = {
    id: string;
    title: string;
    body: string;
    category: NoticeCategory;
    pinned?: boolean;
    created_at: string;
};

function fromNoticeRow(r: NoticeRow): Notice {
    return {
        id: r.id,
        title: r.title || '',
        body: r.body || '',
        category: r.category || 'General',
        pinned: Boolean(r.pinned),
        createdAt: r.created_at || new Date().toISOString(),
    };
}

function readLocalNotices(): Notice[] {
    try {
        const raw = window.localStorage.getItem(LOCAL_NOTICES_KEY);
        return raw ? (JSON.parse(raw) as Notice[]) : [];
    } catch {
        return [];
    }
}

function writeLocalNotices(list: Notice[]): void {
    try {
        window.localStorage.setItem(LOCAL_NOTICES_KEY, JSON.stringify(list));
    } catch {
        /* ignore */
    }
}

export async function loadNotices(): Promise<Notice[]> {
    if (isSupabaseConfigured) {
        try {
            const sb = getSupabaseClient();
            const { data, error } = await sb
                .from('notices')
                .select('*')
                .order('created_at', { ascending: false });
            if (!error && data) {
                return (data as NoticeRow[]).map(fromNoticeRow);
            }
        } catch {
            /* return empty/local cache gracefully if notices table hasn't been created yet */
        }
    }
    return readLocalNotices();
}

export async function adminSaveNotice(n: Notice): Promise<Notice> {
    if (isSupabaseConfigured) {
        try {
            const sb = getSupabaseClient();
            const token = getAdminToken();
            const { data, error } = await sb.rpc('admin_save_notice', {
                p_admin_token: token,
                p_notice: n,
            });
            if (!error && data) {
                return fromNoticeRow(data as NoticeRow);
            }
            if (error && error.code !== 'PGRST202' && error.code !== '42P01') {
                throwIfError(error);
            }
        } catch (err) {
            if (err instanceof Error && !/PGRST202|42P01|schema cache/i.test(err.message)) {
                throw err;
            }
        }
    }
    const next = [n, ...readLocalNotices().filter((x) => x.id !== n.id)];
    writeLocalNotices(next);
    return n;
}

export async function adminDeleteNotice(noticeId: string): Promise<void> {
    if (isSupabaseConfigured) {
        try {
            const sb = getSupabaseClient();
            const token = getAdminToken();
            const { error } = await sb.rpc('admin_delete_notice', {
                p_admin_token: token,
                p_notice_id: noticeId,
            });
            if (error && error.code !== 'PGRST202' && error.code !== '42P01') {
                throwIfError(error);
            }
        } catch (err) {
            if (err instanceof Error && !/PGRST202|42P01|schema cache/i.test(err.message)) {
                throw err;
            }
        }
    }
    writeLocalNotices(readLocalNotices().filter((x) => x.id !== noticeId));
}

// ---- SOS Emergency Alerts ----

export async function saveSosAlert(a: SosAlert): Promise<void> {
    if (!isSupabaseConfigured) return;
    const sb = getSupabaseClient();
    const { error } = await sb.from('sos_alerts').insert({
        id: a.id,
        student_id: a.studentId,
        student_name: a.studentName,
        tower: a.tower || '',
        room: a.room || '',
        bed: a.bed || '',
        phone: a.phone || '',
        location_text: a.locationText || '',
        created_at: a.createdAt,
    });
    if (error && error.code !== 'PGRST205' && error.code !== '42P01') {
        throwIfError(error);
    }
}

// Demo accounts are now seeded once server-side via supabase/schema.sql.
// Kept as a no-op export for compatibility with App.tsx bootstrap.
export async function seedDemoDataIfNeeded(): Promise<void> {
    /* intentionally empty */
}
