import { GatePass, Student } from './types';

// Standalone version: the original app (built inside AWS Quick) persisted
// gate passes via Quick's shared page-storage runtime, which only exists
// inside Quick's sandbox. This version keeps the exact same function
// signatures but stores data in the browser's localStorage instead, so the
// app works fully standalone (GitHub Pages, a Capacitor/Cordova APK, or any
// static host). Data is local to each device/browser, not shared across
// devices the way Quick's shared storage was.

const TABLE_KEY = 'gate-passes';
const SESSION_KEY = 'hostel-student';

export function errorMessage(e: unknown): string {
    if (e instanceof Error) return e.message;
    return 'Something went wrong. Please try again.';
}

function readTable(): GatePass[] {
    try {
        const raw = window.localStorage.getItem(TABLE_KEY);
        return raw ? (JSON.parse(raw) as GatePass[]) : [];
    } catch {
        return [];
    }
}

function writeTable(items: GatePass[]): void {
    window.localStorage.setItem(TABLE_KEY, JSON.stringify(items));
}

export async function loadPasses(): Promise<GatePass[]> {
    return readTable().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function savePass(p: GatePass): Promise<void> {
    const items = readTable().filter((x) => x.id !== p.id);
    items.push(p);
    writeTable(items);
}

export function studentIdFor(name: string, tower: string, room: string): string {
    return `${name}|${tower}|${room}`.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function loadSavedStudent(): Student | null {
    try {
        const raw = window.localStorage.getItem(SESSION_KEY);
        return raw ? (JSON.parse(raw) as Student) : null;
    } catch {
        return null;
    }
}

export function saveStudent(s: Student | null): void {
    try {
        if (s) window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
        else window.localStorage.removeItem(SESSION_KEY);
    } catch {
        /* storage unavailable: student signs in again next time */
    }
}
