import { formatTower } from '../theme';
import { SharingTier } from '../types';

export type WardenContact = {
    name: string;
    role: string;
    place: string;
    phone: string;
};

export type EmergencyContact = {
    id: string;
    label: string;
    phone: string;
    urgent?: boolean;
};

export const HOSTEL_WARDENS: WardenContact[] = [
    { name: 'Amulya Kumar Sahu', role: 'Hostel Warden', place: 'Hostel', phone: '9035065266' },
    { name: 'Anitha Anitha', role: 'Hostel Warden', place: 'Hostel', phone: '7975465712' },
    { name: 'Chandbibi Nadaf', role: 'Hostel Warden', place: 'Hostel', phone: '9980235730' },
    { name: 'DANDIGUNTA MURALIDHAR', role: 'Hostel Warden', place: 'Hostel', phone: '9035352093' },
    { name: 'Dean Dsilva', role: 'Hostel Warden', place: 'Hostel', phone: '9065226049' },
    { name: 'Gagana KS', role: 'Hostel Warden', place: 'Hostel', phone: '6362280860' },
    { name: 'Ganesh Babu', role: 'Hostel Warden', place: 'Hostel', phone: '9901960392' },
    { name: 'Indira S Res', role: 'Hostel Warden', place: 'Hostel', phone: '9741175830' },
    { name: 'LAKSHMI LAKSHMI', role: 'Hostel Warden', place: 'Hostel', phone: '9380932024' },
    { name: 'Mercy Chalakkal', role: 'Hostel Warden', place: 'Hostel', phone: '8296253049' },
    { name: 'RAVIKUMARA RAVIKUMARA', role: 'Hostel Warden', place: 'Hostel', phone: '7483078159' },
    { name: 'SHEKSHAVALLI B K', role: 'Hostel Warden', place: 'Hostel', phone: '9035137754' },
];

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
    { id: 'warden', label: 'Warden', phone: '+91 98765 43210', urgent: false },
    { id: 'security', label: 'Security', phone: '+91 98765 00001', urgent: false },
    { id: 'medical', label: 'Medical', phone: '+91 98765 11111', urgent: false },
    { id: 'police', label: 'Police', phone: '100', urgent: true },
    { id: 'fire', label: 'Fire', phone: '101', urgent: true },
    { id: 'ambulance', label: 'Ambulance', phone: '108', urgent: true },
];

export const SUPPORT_OFFICE = {
    title: "S' Residences Office",
    phoneDisplay: '+91-96063 06540',
    phoneHref: '+919606306540',
    admissionEmail: 'admission@poshtell.com',
    supportEmail: 'support@poshtell.com',
    weekdayHours: 'Mon – Fri: 9:00 AM – 6:00 PM',
    weekendHours: 'Sat: 9:00 AM – 1:00 PM · Sun: Closed',
    locationName: "S' Residences",
    address: "#515/528, Devarakaggalahalli Village, Kanakapura Main Road, Harohalli Hobli & Taluk, Bengaluru South District-562112, Karnataka",
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent("S' Residences #515/528 Devarakaggalahalli Village Kanakapura Main Road Harohalli Bengaluru 562112"),
};

export const SHARING_TIER_OPTIONS: SharingTier[] = ['Two Tier', 'Three Tier', 'Four Tier'];

/**
 * Default sharing rules per tower:
 * - Tower 2 -> Four Tier
 * - Tower 3 -> Two Tier
 * - Tower 1 -> Chooseable between Four Tier and Three Tier (defaults to Four Tier)
 */
export function defaultSharingTierForTower(tower?: string): SharingTier {
    const t = formatTower(tower).toUpperCase();
    if (t === 'T3') return 'Two Tier';
    if (t === 'T2') return 'Four Tier';
    if (t === 'T1') return 'Four Tier';
    return 'Four Tier';
}

export function sharingOptionsForTower(tower?: string): SharingTier[] {
    const t = formatTower(tower).toUpperCase();
    if (t === 'T1') return ['Four Tier', 'Three Tier'];
    if (t === 'T2') return ['Four Tier', 'Three Tier', 'Two Tier'];
    if (t === 'T3') return ['Two Tier', 'Three Tier', 'Four Tier'];
    return SHARING_TIER_OPTIONS;
}

export function sharingCapacity(tier?: string): number {
    const v = (tier || '').toLowerCase();
    if (v.includes('two') || v.includes('2')) return 2;
    if (v.includes('three') || v.includes('3')) return 3;
    return 4;
}

export function resolveSharingTier(tower?: string, override?: string): SharingTier {
    const v = (override || '').trim();
    if (v === 'Two Tier' || v === 'Three Tier' || v === 'Four Tier') return v;
    return defaultSharingTierForTower(tower);
}

export function findWardenPhone(wardenName?: string): string {
    const q = (wardenName || '').trim().toLowerCase();
    if (!q) return '';
    return HOSTEL_WARDENS.find((w) => w.name.toLowerCase() === q)?.phone || '';
}

export const DEFAULT_ROOM_WARDEN = 'DANDIGUNTA MURALIDHAR, Shivaraj R';
export const HOUSEKEEPING_SCHEDULE = 'Tue & Fri | 10:00 AM';

export function fullTowerName(tower?: string): string {
    const v = (tower || '').trim();
    if (!v) return '-';
    const m = v.match(/(\d+)/);
    if (m) return `Tower ${m[1]}`;
    return v;
}

export function formatTowerDashed(tower?: string): string {
    const v = (tower || '').trim();
    if (!v) return '-';
    const m = v.match(/(\d+)/);
    if (m) return `Tower - ${m[1]}`;
    return v;
}

export function deriveFloorFromRoom(room?: string): string {
    const digits = (room || '').trim().replace(/\D/g, '');
    if (!digits) return '-';
    const floor = digits.length >= 3 ? parseInt(digits.slice(0, digits.length - 2), 10) : parseInt(digits[0], 10);
    if (isNaN(floor)) return '-';
    if (floor === 0) return 'Ground Floor';
    const suffix = floor % 100 >= 11 && floor % 100 <= 13 ? 'th' : floor % 10 === 1 ? 'st' : floor % 10 === 2 ? 'nd' : floor % 10 === 3 ? 'rd' : 'th';
    return `${floor}${suffix} Floor`;
}
