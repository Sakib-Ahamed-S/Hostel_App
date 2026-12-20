import { Complaint, GatePass, LaundryRequest, PaymentTxn, SimpleRequest, Student, VisitorPass } from './types';

// Standalone version: the original app (built inside AWS Quick) persisted
// every table below through Quick's shared page-storage runtime, which only
// exists inside Quick's sandbox. This version keeps the exact same function
// names and signatures but stores everything in the browser's localStorage
// instead, so the app works fully standalone (GitHub Pages, a Capacitor/
// Cordova APK, or any static host). Data is local to each device/browser -
// it is NOT shared between a student's device and the admin's device the
// way Quick's shared storage was. If you need that, you will need your own
// backend and to swap the implementations below for calls to it; every
// other file in this project is unaffected by that change.

const TABLE_PASSES = 'gate-passes';
const TABLE_STUDENTS = 'students';
const TABLE_PAYMENTS = 'payments';
const TABLE_LAUNDRY = 'laundry';
const TABLE_REQUESTS = 'simple-requests';
const TABLE_COMPLAINTS = 'complaints';
const TABLE_VISITORS = 'visitor-passes';
const SESSION_KEY = 'hostel-student-id';
const SEED_KEY = 'hostel-seeded-v2';

// Master login for the hostel admin panel. This check runs entirely in the
// browser (there is no server here), so it is a soft gate that keeps casual
// visitors out of the admin view - it is not real authentication, since
// anyone who inspects the app's code can read these values.
export const ADMIN_USERNAME = 'SOE-HOSTEL';
export const ADMIN_PASSWORD = 'Rockers@1975';

export function errorMessage(e: unknown): string {
    if (e instanceof Error) return e.message;
    return 'Something went wrong. Please try again.';
}

function tableKey(tableName: string): string {
    return `hostel-table-${tableName}`;
}

function readTable<T>(tableName: string): Record<string, T> {
    try {
        const raw = window.localStorage.getItem(tableKey(tableName));
        return raw ? (JSON.parse(raw) as Record<string, T>) : {};
    } catch {
        return {};
    }
}

function writeTable<T>(tableName: string, data: Record<string, T>): void {
    try {
        window.localStorage.setItem(tableKey(tableName), JSON.stringify(data));
    } catch {
        /* storage unavailable (e.g. private browsing quota) - the write is dropped */
    }
}

async function loadTable<T>(tableName: string): Promise<T[]> {
    return Object.values(readTable<T>(tableName));
}

async function saveTableItem<T>(tableName: string, key: string, value: T): Promise<void> {
    const data = readTable<T>(tableName);
    data[key] = value;
    writeTable(tableName, data);
}

// ---- Gate passes (shared across every student and the admin panel) ----

export async function loadPasses(): Promise<GatePass[]> {
    const passes = await loadTable<GatePass>(TABLE_PASSES);
    return passes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function savePass(p: GatePass): Promise<void> {
    await saveTableItem(TABLE_PASSES, p.id, p);
}

// ---- Student accounts (created only by the admin panel) ----

export async function loadStudents(): Promise<Student[]> {
    return loadTable<Student>(TABLE_STUDENTS);
}

export async function saveStudentRecord(s: Student): Promise<void> {
    await saveTableItem(TABLE_STUDENTS, s.id, s);
}

export async function findStudent(username: string, password: string): Promise<Student | null> {
    const students = await loadStudents();
    const u = username.trim().toLowerCase();
    const match = students.find((s) => s.username.trim().toLowerCase() === u && s.password === password);
    return match ?? null;
}

export async function usernameExists(username: string): Promise<boolean> {
    const students = await loadStudents();
    const u = username.trim().toLowerCase();
    return students.some((s) => s.username.trim().toLowerCase() === u);
}

// ---- Payments ----

export async function loadPayments(): Promise<PaymentTxn[]> {
    const txns = await loadTable<PaymentTxn>(TABLE_PAYMENTS);
    return txns.sort((a, b) => b.date.localeCompare(a.date));
}

export async function savePaymentTxn(p: PaymentTxn): Promise<void> {
    await saveTableItem(TABLE_PAYMENTS, p.id, p);
}

// ---- Laundry ----

export async function loadLaundry(): Promise<LaundryRequest[]> {
    const items = await loadTable<LaundryRequest>(TABLE_LAUNDRY);
    return items.sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
}

export async function saveLaundryRequest(r: LaundryRequest): Promise<void> {
    await saveTableItem(TABLE_LAUNDRY, r.id, r);
}

// ---- Room change / move-out requests ----

export async function loadSimpleRequests(): Promise<SimpleRequest[]> {
    const items = await loadTable<SimpleRequest>(TABLE_REQUESTS);
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveSimpleRequest(r: SimpleRequest): Promise<void> {
    await saveTableItem(TABLE_REQUESTS, r.id, r);
}

// ---- Complaints ----

export async function loadComplaints(): Promise<Complaint[]> {
    const items = await loadTable<Complaint>(TABLE_COMPLAINTS);
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveComplaint(c: Complaint): Promise<void> {
    await saveTableItem(TABLE_COMPLAINTS, c.id, c);
}

// ---- Visitor passes ----

export async function loadVisitorPasses(): Promise<VisitorPass[]> {
    const items = await loadTable<VisitorPass>(TABLE_VISITORS);
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveVisitorPass(v: VisitorPass): Promise<void> {
    await saveTableItem(TABLE_VISITORS, v.id, v);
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

// ---- Demo seed data (first run only, so the app is not empty before the admin creates logins) ----

function blankStudent(overrides: Partial<Student>): Student {
    return {
        id: '',
        username: '',
        password: '',
        name: '',
        tower: '',
        room: '',
        bed: '',
        phone: '',
        usn: '',
        course: '',
        gender: '',
        bloodGroup: '',
        dob: '',
        email: '',
        aadhaarNumber: '',
        parentName: '',
        parentMobile: '',
        parentEmail: '',
        localGuardian: '',
        emergencyContact: '',
        address: '',
        agreementStart: '',
        agreementEnd: '',
        moveInDate: '',
        moveOutDate: '',
        photoDataUrl: '',
        ...overrides,
    };
}

export async function seedDemoDataIfNeeded(): Promise<void> {
    try {
        if (window.localStorage.getItem(SEED_KEY)) return;
    } catch {
        /* ignore, try seeding anyway */
    }
    try {
        const students = await loadStudents();
        if (students.length === 0) {
            const demo = blankStudent({
                id: 'demo',
                username: 'demo',
                password: 'demo123',
                name: 'Arjun Mehta',
                tower: 'Tower - 2',
                room: '214',
                bed: 'Bed B',
                phone: '98765 43210',
                usn: '1DS22CS045',
                course: 'B.Tech - Computer Science & Engineering',
                gender: 'Male',
                bloodGroup: 'A+',
                dob: '2005-03-14',
                email: 'arjun.mehta@gmail.com',
                parentName: 'Rakesh Mehta',
                parentMobile: '98111 22333',
                parentEmail: 'rakesh.mehta@gmail.com',
                emergencyContact: '98766 54321',
                address: 'No. 14, 2nd Cross, Indira Nagar, Bengaluru, Karnataka 560038',
                agreementStart: '2026-08-01',
                agreementEnd: '2027-07-31',
                moveInDate: '2026-08-03',
            });
            await saveStudentRecord(demo);
            const payments: PaymentTxn[] = [
                { id: 'pay-1', studentId: 'demo', category: 'Hostel Fee', label: 'Hostel Fee Payment', amount: 90000, status: 'Confirmed', date: '2026-09-02' },
                { id: 'pay-2', studentId: 'demo', category: 'Hostel Fee', label: 'Hostel Fee Payment', amount: 29000, status: 'Confirmed', date: '2026-09-02' },
                { id: 'pay-3', studentId: 'demo', category: 'Mess Fee', label: 'Mess Fee Payment', amount: 60000, status: 'Confirmed', date: '2026-09-02' },
                { id: 'pay-4', studentId: 'demo', category: 'Mess Fee', label: 'Mess Fee Payment', amount: 34500, status: 'Confirmed', date: '2026-09-02' },
            ];
            for (const p of payments) await savePaymentTxn(p);
        }
    } catch {
        /* storage not reachable yet; the app still works, just without seed data */
    } finally {
        try {
            window.localStorage.setItem(SEED_KEY, '1');
        } catch {
            /* ignore */
        }
    }
}
