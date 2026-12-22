import React from 'react';

export const C = {
    bg: '#f5f6fb',
    surface: '#ffffff',
    ink: '#1d1f2b',
    muted: '#5f6372',
    line: '#e4e5ee',
    orange: '#e8590c',
    orangeBtn: '#f26b21',
    orangeSoft: '#ffe3d3',
    orangeTint: '#fff4ec',
    green: '#1b7a3a',
    greenSoft: '#dcf5e3',
    greenLine: '#2e9e55',
    amber: '#8a5300',
    amberSoft: '#fdecc8',
    red: '#b3261e',
    redSoft: '#fbe1df',
    greySoft: '#ececf2',
    indigo: '#4a4ac4',
    indigoSoft: '#e1e0fb',
    mint: '#d6f3e0',
    peach: '#fde7da',
};

export const FONT = '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

export const S: Record<string, React.CSSProperties> = {
    shell: { minHeight: '100dvh', width: '100%', background: '#e9eaf2', display: 'flex', justifyContent: 'center', fontFamily: FONT, color: C.ink },
    phone: { width: '100%', maxWidth: 480, minHeight: '100dvh', background: C.bg, position: 'relative', display: 'flex', flexDirection: 'column', overflowX: 'hidden' },
    scroll: { flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: 'calc(96px + env(safe-area-inset-bottom, 0px))' },
    pad: { paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' },
    h1: { fontSize: 24, fontWeight: 700, margin: 0 },
    h2: { fontSize: 20, fontWeight: 600, margin: '0 0 12px' },
    muted: { color: C.muted, fontSize: 13 },
    card: { background: C.surface, border: `1px solid ${C.line}`, borderRadius: 16, padding: 16 },
    label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 },
    input: { width: '100%', boxSizing: 'border-box', minHeight: 46, padding: '0 12px', border: '1px solid #aeb1c2', borderRadius: 12, fontSize: 16, fontFamily: FONT, color: C.ink, background: '#fff' },
    textarea: { width: '100%', boxSizing: 'border-box', minHeight: 72, padding: 12, border: '1px solid #aeb1c2', borderRadius: 12, fontSize: 16, fontFamily: FONT, color: C.ink, background: '#fff', resize: 'vertical' },
    btn: { minHeight: 48, width: '100%', borderRadius: 999, border: 'none', background: C.orangeBtn, color: '#fff', fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, touchAction: 'manipulation' },
    btnOutline: { minHeight: 48, width: '100%', borderRadius: 999, border: `1.5px solid ${C.orangeBtn}`, background: '#fff', color: '#c2410c', fontSize: 16, fontWeight: 600, cursor: 'pointer', fontFamily: FONT, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, touchAction: 'manipulation' },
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
