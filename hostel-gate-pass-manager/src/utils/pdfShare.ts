import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { jsPDF } from 'jspdf';
import { PaymentTxn, Student } from '../types';
import { formatBed, longDate } from '../theme';
import { fullTowerName, resolveSharingTier, SUPPORT_OFFICE } from '../data/hostelContacts';
import { downloadFile } from './downloadFile';

function toBase64(uint8: Uint8Array): string {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < uint8.length; i += chunk) {
        binary += String.fromCharCode(...uint8.subarray(i, i + chunk));
    }
    return btoa(binary);
}

/**
 * Deterministic unique receipt ID for a payment transaction so the PDF
 * filename, receipt screen, and copy button always show the exact same ID.
 */
export function getReceiptId(txn: PaymentTxn): string {
    const clean = txn.id.replace(/[^a-zA-Z0-9_-]/g, '');
    if (txn.category === 'Mess Fee') {
        if (clean.startsWith('pay_')) return clean;
        return `pay_TX_${clean.replace(/^pay-?/i, '')}`;
    }
    if (/^\d{8,}$/.test(clean)) return clean;
    let h = 1147890000;
    for (let i = 0; i < txn.id.length; i++) {
        h = (Math.imul(31, h) + txn.id.charCodeAt(i)) >>> 0;
    }
    return String(1147000000 + (h % 89999999));
}

function pdfBlobFromDoc(doc: jsPDF): Blob {
    return doc.output('blob');
}

async function deliverPdf(filename: string, title: string, doc: jsPDF, preferShare: boolean): Promise<'shared' | 'downloaded'> {
    const safeName = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    const blob = pdfBlobFromDoc(doc);

    // Native Android / iOS APK: write to cache & open native Share Sheet
    // (works for WhatsApp, Gmail, Drive, Files, etc.)
    if (Capacitor.isNativePlatform()) {
        try {
            const buffer = new Uint8Array(doc.output('arraybuffer'));
            const base64Data = toBase64(buffer);
            const saved = await Filesystem.writeFile({
                path: safeName,
                data: base64Data,
                directory: Directory.Cache,
                recursive: true,
            });
            await Share.share({
                title,
                text: `${title} (${safeName})`,
                url: saved.uri,
                dialogTitle: preferShare ? 'Share PDF receipt' : 'Save or share PDF receipt',
            });
            return 'shared';
        } catch {
            // Fall through to browser download if native share was cancelled/unavailable
        }
    }

    // Modern mobile browsers: share actual PDF file if supported
    if (preferShare && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
            const file = new File([blob], safeName, { type: 'application/pdf' });
            const canShareFiles =
                typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;
            if (canShareFiles) {
                await navigator.share({ title, files: [file] });
                return 'shared';
            }
        } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
                return 'shared';
            }
        }
    }

    downloadFile(safeName, blob);
    return 'downloaded';
}

export function buildReceiptPdf(txn: PaymentTxn, student: Student, receiptId: string): jsPDF {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const isMess = txn.category === 'Mess Fee';
    const brandR = isMess ? 46 : 238;
    const brandG = isMess ? 129 : 96;
    const brandB = isMess ? 60 : 22;

    const w = doc.internal.pageSize.getWidth();

    // Header band
    doc.setFillColor(brandR, brandG, brandB);
    doc.rect(0, 0, w, 130, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('MY POSHTELL', 44, 52);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text("S' Residences · Official Payment Receipt", 44, 72);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(`INR ${txn.amount.toLocaleString('en-IN')}`, w - 44, 62, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.text(txn.label, w - 44, 80, { align: 'right' });

    // Status pill
    doc.setFillColor(221, 247, 227);
    doc.roundedRect(44, 152, 162, 26, 13, 13, 'F');
    doc.setTextColor(27, 122, 58);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(txn.status === 'Confirmed' ? 'PAYMENT CONFIRMED' : 'PAYMENT PENDING', 125, 169, { align: 'center' });

    // Receipt meta card
    doc.setDrawColor(228, 229, 238);
    doc.setLineWidth(1);
    doc.roundedRect(44, 198, w - 88, 290, 10, 10, 'S');

    const rows: [string, string][] = [
        [isMess ? 'Transaction ID' : 'Payment Ref ID', receiptId],
        ['Payment For', txn.label],
        ['Category', txn.category],
        ['Amount Paid', `INR ${txn.amount.toLocaleString('en-IN')}`],
        ['Date', longDate(txn.date)],
        ['Status', txn.status],
        ['Student Name', student.name || student.username],
        ['USN', student.usn || '-'],
        ['Room / Tower', `${fullTowerName(student.tower)} · Room ${student.room || '-'}${student.bed ? ' · ' + formatBed(student.bed) : ''}`],
    ];

    let y = 230;
    rows.forEach(([k, v], i) => {
        if (i > 0) {
            doc.setDrawColor(238, 240, 244);
            doc.line(64, y - 16, w - 64, y - 16);
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10.5);
        doc.setTextColor(107, 114, 128);
        doc.text(k, 64, y);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(29, 31, 43);
        doc.text(String(v), w - 64, y, { align: 'right' });
        y += 30;
    });

    // Confirmation notice
    doc.setFillColor(246, 247, 250);
    doc.roundedRect(44, 510, w - 88, 48, 8, 8, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(95, 99, 114);
    doc.text(
        'This payment has been confirmed and recorded in your hostel account. This is a computer-generated receipt.',
        w / 2,
        538,
        { align: 'center', maxWidth: w - 120 }
    );

    // Footer
    doc.setFontSize(9.5);
    doc.setTextColor(138, 143, 158);
    doc.text(
        `${SUPPORT_OFFICE.locationName} · ${SUPPORT_OFFICE.phoneDisplay} · ${SUPPORT_OFFICE.supportEmail}`,
        w / 2,
        595,
        { align: 'center' }
    );
    doc.text(SUPPORT_OFFICE.address, w / 2, 610, { align: 'center', maxWidth: w - 100 });

    return doc;
}

export async function shareOrDownloadReceiptPdf(
    txn: PaymentTxn,
    student: Student,
    receiptId: string,
    preferShare: boolean
): Promise<'shared' | 'downloaded'> {
    const doc = buildReceiptPdf(txn, student, receiptId);
    return deliverPdf(`${receiptId}.pdf`, `${txn.label} Receipt`, doc, preferShare);
}

export const AGREEMENT_SECTIONS: { title: string; points: string[] }[] = [
    {
        title: '1. Accommodation & Occupancy',
        points: [
            'The Resident is allotted the specified bed, room, and tower on a non-transferable license basis strictly for academic residency.',
            'Sub-letting, room swapping without prior written Warden approval, or hosting unauthorized overnight guests is strictly prohibited.',
            'Room sharing tier (Two Tier / Three Tier / Four Tier) is assigned per tower policy and management allocation.',
        ],
    },
    {
        title: '2. Hostel Fees, Mess & Refund Policy',
        points: [
            'All hostel and mess fees must be paid within the stipulated due dates communicated by the management office.',
            'Official payment receipts are issued digitally inside the My Poshtell app and should be preserved for accounts verification.',
            'Security deposit refunds (if applicable) are processed after room inspection, key handover, and clearance of pending dues.',
        ],
    },
    {
        title: '3. Gate Pass, Curfew & Parent Approval',
        points: [
            'Residents must apply for a valid digital gate pass before leaving the campus and scan the gate QR during exit and return.',
            'Day Out and Academic Passes require Warden clearance (unless auto-approved for eligible profiles).',
            'Overnight Passes and Vacation Leave Passes require Parent Approval in addition to Warden clearance.',
        ],
    },
    {
        title: '4. Discipline, Safety & Care of Property',
        points: [
            'Possession or use of alcohol, tobacco, narcotics, weapons, or banned electrical appliances is strictly prohibited.',
            'Quiet hours must be observed from 10:30 PM to 6:00 AM to maintain a conducive study environment.',
            'Any damage to furniture, electrical fixtures, walls, or common amenities will be recovered from the responsible resident(s).',
        ],
    },
    {
        title: '5. Visitors, Housekeeping & Maintenance',
        points: [
            'Visitors must be registered via the Visitor Pass section and are permitted only in designated reception/lounge areas during visiting hours.',
            'Residents must keep rooms clean and raise housekeeping or maintenance complaints promptly through the app.',
        ],
    },
    {
        title: '6. Notice Period & Termination',
        points: [
            'Residents requesting early move-out must submit a Move-Out Request through the Profile section at least 30 days in advance.',
            'The management reserves the right to cancel residency in case of serious misconduct, fee default, or repeated policy violations.',
        ],
    },
];

export async function downloadAgreementPdf(student: Student): Promise<'shared' | 'downloaded'> {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();
    const tier = resolveSharingTier(student.tower, student.sharingTier);

    doc.setFillColor(242, 107, 33);
    doc.rect(0, 0, w, 92, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('MY POSHTELL', 44, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.text("Hostel Residence Agreement · S' Residences", 44, 62);

    let y = 120;
    doc.setTextColor(29, 31, 43);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Resident & Stay Summary', 44, y);
    y += 12;

    doc.setDrawColor(228, 229, 238);
    doc.roundedRect(44, y, w - 88, 126, 8, 8, 'S');
    const summary: [string, string][] = [
        ['Resident Name', student.name || student.username],
        ['USN / Course', `${student.usn || '-'} / ${student.course || '-'}`],
        ['Phone / Email', `${student.phone || '-'} / ${student.email || '-'}`],
        ['Allotment', `${fullTowerName(student.tower)} · Room ${student.room || '-'} · ${formatBed(student.bed) || '-'} (${tier})`],
        ['Agreement Period', student.agreementStart && student.agreementEnd ? `${longDate(student.agreementStart)} to ${longDate(student.agreementEnd)}` : 'Academic Year'],
        ['Move-in / Move-out', `${student.moveInDate ? longDate(student.moveInDate) : '-'}  /  ${student.moveOutDate ? longDate(student.moveOutDate) : '-'}`],
    ];
    let sy = y + 20;
    summary.forEach(([k, v]) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(107, 114, 128);
        doc.text(k, 58, sy);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(29, 31, 43);
        doc.text(v, 185, sy, { maxWidth: w - 245 });
        sy += 19;
    });

    y += 150;
    AGREEMENT_SECTIONS.forEach((sec) => {
        if (y > h - 110) {
            doc.addPage();
            y = 54;
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(232, 89, 12);
        doc.text(sec.title, 44, y);
        y += 14;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.3);
        doc.setTextColor(55, 65, 81);
        sec.points.forEach((pt) => {
            const lines = doc.splitTextToSize(`• ${pt}`, w - 98) as string[];
            if (y + lines.length * 12 > h - 70) {
                doc.addPage();
                y = 54;
            }
            doc.text(lines, 50, y);
            y += lines.length * 12.5 + 2;
        });
        y += 6;
    });

    if (y > h - 100) {
        doc.addPage();
        y = 60;
    }
    y += 16;
    doc.setDrawColor(190, 194, 208);
    doc.line(44, y + 26, 220, y + 26);
    doc.line(w - 220, y + 26, w - 44, y + 26);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(107, 114, 128);
    doc.text('Resident Signature & Date', 44, y + 40);
    doc.text(student.wardenName ? `Warden (${student.wardenName})` : 'Hostel Warden / Management', w - 44, y + 40, { align: 'right' });

    const safeUser = (student.username || student.id || 'resident').replace(/[^a-zA-Z0-9_-]/g, '_');
    return deliverPdf(`Hostel-Agreement-${safeUser}.pdf`, 'Hostel Residence Agreement', doc, false);
}
