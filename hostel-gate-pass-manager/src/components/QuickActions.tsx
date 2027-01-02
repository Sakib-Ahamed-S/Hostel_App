import React from 'react';
import { C, S } from '../theme';
import {
    IconAlertBell,
    IconBack,
    IconBed,
    IconBroom,
    IconCard,
    IconDoorOpen,
    IconHeadset,
    IconMegaphone,
    IconMessSeal,
    IconUsers,
    IconWrench,
} from './Icons';

export type QuickActionId =
    | 'complaint'
    | 'messMenu'
    | 'payments'
    | 'gatePass'
    | 'roomDetails'
    | 'notices'
    | 'visitor'
    | 'housekeeping'
    | 'support'
    | 'emergency';

type Props = {
    onBack: () => void;
    onSelect: (id: QuickActionId) => void;
};

const ACTIONS: {
    id: QuickActionId;
    title: string;
    sub: string;
    bg: string;
    fg: string;
    icon: (c: string) => React.ReactNode;
}[] = [
    {
        id: 'complaint',
        title: 'Raise Complaint',
        sub: 'Report maintenance issues or complaints',
        bg: '#fff0e8',
        fg: C.orangeBtn,
        icon: (c) => <IconWrench size={19} color={c} />,
    },
    {
        id: 'messMenu',
        title: 'Mess Menu',
        sub: "View today's menu & meal schedule",
        bg: '#e9f6ea',
        fg: '#2e8b3c',
        icon: (c) => <IconMessSeal size={20} color={c} />,
    },
    {
        id: 'payments',
        title: 'Payments & Receipts',
        sub: 'Pay dues and download receipts',
        bg: '#eeeeff',
        fg: '#3f42b5',
        icon: (c) => <IconCard size={19} color={c} />,
    },
    {
        id: 'gatePass',
        title: 'Gate Pass',
        sub: 'Request and manage your gate pass',
        bg: '#fdf2ec',
        fg: '#c25128',
        icon: (c) => <IconDoorOpen size={19} color={c} />,
    },
    {
        id: 'roomDetails',
        title: 'Room Details',
        sub: 'View room information & occupancy',
        bg: '#edf4ff',
        fg: '#2563eb',
        icon: (c) => <IconBed size={19} color={c} />,
    },
    {
        id: 'notices',
        title: 'Notices',
        sub: 'Latest announcements from management',
        bg: '#f4eeff',
        fg: C.orangeBtn,
        icon: (c) => <IconMegaphone size={19} color={c} />,
    },
    {
        id: 'visitor',
        title: 'Visitor Request',
        sub: 'Apply and manage visitor request',
        bg: '#e8f5ea',
        fg: '#2f853b',
        icon: (c) => <IconUsers size={19} color={c} />,
    },
    {
        id: 'housekeeping',
        title: 'Housekeeping',
        sub: 'Request room cleaning services',
        bg: '#fff1e8',
        fg: '#e06726',
        icon: (c) => <IconBroom size={19} color={c} />,
    },
    {
        id: 'support',
        title: 'Support / Helpdesk',
        sub: 'Contact hostel support teams',
        bg: '#f0ecff',
        fg: '#5b42c4',
        icon: (c) => <IconHeadset size={19} color={c} />,
    },
    {
        id: 'emergency',
        title: 'Emergency Contact',
        sub: 'Call security, warden or emergency services',
        bg: '#feeceb',
        fg: '#d92d20',
        icon: (c) => <IconAlertBell size={19} color={c} />,
    },
];

export const QuickActions = ({ onBack, onSelect }: Props) => (
    <div style={{ ...S.scroll, paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))' }}>
        <div
            style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fff',
                borderBottom: `1px solid ${C.line}`,
                padding: 'calc(14px + env(safe-area-inset-top, 0px)) 14px 14px',
            }}
        >
            <button
                aria-label="Back"
                onClick={onBack}
                style={{ position: 'absolute', left: 10, bottom: 9, background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}
            >
                <IconBack size={21} />
            </button>
            <h1 style={{ ...S.h1, fontSize: 17 }}>Quick Actions</h1>
        </div>

        <div style={{ ...S.pad, marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 11 }}>
            {ACTIONS.map((a) => (
                <button
                    key={a.id}
                    onClick={() => onSelect(a.id)}
                    style={{
                        textAlign: 'left',
                        background: '#fff',
                        border: '1px solid #eef0f4',
                        borderRadius: 15,
                        padding: '13px 12px 14px',
                        boxShadow: '0 2px 8px rgba(16,24,40,0.03)',
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                        color: C.ink,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: 116,
                        touchAction: 'manipulation',
                    }}
                >
                    <div
                        aria-hidden="true"
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: a.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        {a.icon(a.fg)}
                    </div>
                    <div style={{ marginTop: 16 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5, lineHeight: 1.25 }}>{a.title}</div>
                        <div style={{ color: C.muted, fontSize: 11, marginTop: 3, lineHeight: 1.32 }}>{a.sub}</div>
                    </div>
                </button>
            ))}
        </div>
    </div>
);
