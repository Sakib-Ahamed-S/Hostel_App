import React from 'react';

export const C = {
    bg: '#f6f7fa',
    surface: '#ffffff',
    ink: '#1d1f2b',
    muted: '#6b7280',
    line: '#eaecf0',
    orange: '#e8590c',
    orangeBtn: '#f26b21',
    orangeSoft: '#ffe3d3',
    orangeTint: '#fff5ee',
    green: '#1b7a3a',
    greenSoft: '#ddf7e3',
    greenLine: '#22a559',
    outIconBg: '#edf8f0',
    amber: '#7d7c00',
    amberSoft: '#f3f886',
    amberDot: '#f28b30',
    amberLine: '#a5ac00',
    red: '#b3261e',
    redSoft: '#fbe1df',
    greySoft: '#ececf2',
    indigo: '#3f42b5',
    indigoSoft: '#e5e2fb',
    pinkExit: '#f40076',
    mint: '#dff5e7',
    peach: '#fde9dc',
};

export const FONT = '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const S: Record<string, React.CSSProperties> = {
    shell: { minHeight: '100dvh', width: '100%', background: '#e9eaf2', display: 'flex', justifyContent: 'center', fontFamily: FONT, color: C.ink },
    phone: { width: '100%', maxWidth: 430, minHeight: '100dvh', background: C.bg, position: 'relative', display: 'flex', flexDirection: 'column' },
    scroll: { flex: 1, width: '100%', paddingBottom: 'calc(76px + env(safe-area-inset-bottom, 0px))' },
    pad: { paddingLeft: 'max(14px, env(safe-area-inset-left, 0px))', paddingRight: 'max(14px, env(safe-area-inset-right, 0px))' },
    h1: { fontSize: 21, fontWeight: 700, margin: 0, letterSpacing: '-0.02em' },
    h2: { fontSize: 16, fontWeight: 700, margin: '0 0 10px', letterSpacing: '-0.01em' },
    muted: { color: C.muted, fontSize: 12 },
    card: { background: C.surface, border: `1px solid ${C.line}`, borderRadius: 16, padding: 13, boxShadow: '0 1px 3px rgba(16,24,40,0.03)' },
    label: { display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 },
    input: { width: '100%', boxSizing: 'border-box', minHeight: 42, padding: '0 12px', border: '1px solid #cbd0dc', borderRadius: 11, fontSize: 15, fontFamily: FONT, color: C.ink, background: '#fff' },
    textarea: { width: '100%', boxSizing: 'border-box', minHeight: 68, padding: 10, border: '1px solid #cbd0dc', borderRadius: 11, fontSize: 15, fontFamily: FONT, color: C.ink, background: '#fff', resize: 'vertical' },
    btn: { minHeight: 44, width: '100%', borderRadius: 999, border: 'none', background: C.orangeBtn, color: '#fff', fontSize: 14.5, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, touchAction: 'manipulation' },
    btnOutline: { minHeight: 44, width: '100%', borderRadius: 999, border: `1.5px solid ${C.orangeBtn}`, background: '#fff', color: '#e8590c', fontSize: 14.5, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, touchAction: 'manipulation' },
};

export function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

export function toLocalInput(d: Date): string {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function time12(d: Date): string {
    const h = d.getHours();
    return `${pad2(h % 12 === 0 ? 12 : h % 12)}:${pad2(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function shortDateTime(s?: string): string {
    if (!s) return '';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)} | ${time12(d).replace(/^0/, '')}`;
}

export function shortDate(s?: string): string {
    if (!s) return '';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${String(d.getFullYear()).slice(2)}`;
}

export function longDate(s?: string): string {
    if (!s) return '';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function logStamp(s?: string): string {
    if (!s) return 'Pending';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} \u2022 ${time12(d)}`;
}

export function timeOnly(s?: string): string {
    if (!s) return '';
    const d = new Date(s);
    return isNaN(d.getTime()) ? s : time12(d);
}

// A tower is stored as free text (an admin might type "2", "Tower 2", or
// "T2"); always display it the same way, e.g. "T2".
export function formatTower(t?: string): string {
    const v = (t || '').trim();
    if (!v) return '';
    const m = v.match(/(\d+)/);
    if (m) return `T${m[1]}`;
    return /^t/i.test(v) ? v : `T${v}`;
}

// A bed is stored as free text (an admin might type "D" or "Bed D"); always
// display it the same way, e.g. "Bed D".
export function formatBed(b?: string): string {
    const v = (b || '').trim();
    if (!v) return '';
    return /^bed\b/i.test(v) ? v : `Bed ${v}`;
}
