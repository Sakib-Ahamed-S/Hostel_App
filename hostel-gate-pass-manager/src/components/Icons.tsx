import React from 'react';

type P = { size?: number; color?: string };

const base = (size: number, color: string) => ({
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
});

export const IconCheck = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const IconClock = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const IconDoor = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M6 21V4a1 1 0 011-1h10a1 1 0 011 1v17" /><path d="M3 21h18" /><circle cx="14.5" cy="12.5" r="0.8" fill={color} /></svg>
);
export const IconWrench = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M14.5 6.5a4 4 0 005 5l-8.8 8.8a2 2 0 01-2.8-2.8L16.7 8.7" /><path d="M14.5 6.5l3 3" /></svg>
);
export const IconUsers = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><path d="M16 5a3 3 0 010 6" /><path d="M18 14.5c1.8.7 3 2.5 3 4.5" /></svg>
);
export const IconWash = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><rect x="4" y="3" width="16" height="18" rx="2.5" /><circle cx="12" cy="13.5" r="4" /><path d="M8 6.5h2" /></svg>
);
export const IconBuilding = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><rect x="5" y="3" width="14" height="18" rx="1.5" /><path d="M9 7.5h1M14 7.5h1M9 11.5h1M14 11.5h1M9 15.5h1M14 15.5h1" /></svg>
);
export const IconBed = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5" /><circle cx="7" cy="11" r="1.6" /></svg>
);
export const IconCard = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18" /></svg>
);
export const IconUser = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><circle cx="12" cy="8" r="3.6" /><path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" /></svg>
);
export const IconHome = ({ size = 24, color = 'currentColor' }: P) => <IconBuilding size={size} color={color} />;
export const IconPlus = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconBack = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const IconLogOut = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M4 4h7v16H4" /><path d="M10 12h10M16 8l4 4-4 4" /></svg>
);
export const IconLogIn = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M20 4h-7v16h7" /><path d="M4 12h10M10 8l4 4-4 4" /></svg>
);
export const IconQr = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3" /><rect x="8" y="8" width="3" height="3" /><rect x="13" y="8" width="3" height="3" /><rect x="8" y="13" width="3" height="3" /><path d="M13.5 14h2.5v2" /></svg>
);
export const IconHistory = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M3.5 12a8.5 8.5 0 108.5-8.5A8.4 8.4 0 005.5 6.5" /><path d="M3.5 3.5v3.5H7" /><path d="M12 8v4.5l3 1.5" /></svg>
);
export const IconBell = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M6 17V11a6 6 0 1112 0v6l1.5 2h-15z" /><path d="M10 21a2 2 0 004 0" /></svg>
);
export const IconUtensils = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M7 3v8M4.5 3v5a2.5 2.5 0 005 0V3M7 11v10" /><path d="M17 21V3c-2.5 1.5-3.5 4.5-3.5 8H17" /></svg>
);
export const IconMegaphone = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M4 10v4h3l8 4V6L7 10z" /><path d="M18 9a4 4 0 010 6" /></svg>
);
export const IconEdit = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" /></svg>
);
export const IconCamera = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M4 8a2 2 0 012-2h1l1.2-2h7.6L17 6h1a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V8z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const IconChevronRight = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M9 6l6 6-6 6" /></svg>
);
export const IconLock = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>
);
export const IconDocument = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /><path d="M9.5 12.5h5M9.5 16h5" /></svg>
);
export const IconShield = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6z" /><path d="M9 12l2 2 4-4" /></svg>
);
export const IconGear = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 00-2-1.2L14 3h-4l-.4 2.6a7 7 0 00-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 000 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 002 1.2L10 21h4l.4-2.6a7 7 0 002-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z" /></svg>
);
export const IconClose = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const IconBroom = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M14 3L7 17" /><path d="M5 21l2.5-5.5L11 17l-2 4z" /><path d="M9.5 13.5l6-3 2.5 2-7.5 4z" /></svg>
);
export const IconBolt = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M12.5 2.5L5 14h5.5L10 21.5 19 10h-6z" /></svg>
);
export const IconDroplet = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M12 2.5S5.5 10 5.5 14.5a6.5 6.5 0 0013 0C18.5 10 12 2.5 12 2.5z" /></svg>
);
export const IconWifi = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M3 9a16 16 0 0118 0" /><path d="M6.5 13a10.5 10.5 0 0111 0" /><path d="M10 17a5 5 0 014 0" /><circle cx="12" cy="20" r="1" fill={color} /></svg>
);
export const IconSearch = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4.3-4.3" /></svg>
);
export const IconSliders = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="1.6" fill={color} /><circle cx="16" cy="12" r="1.6" fill={color} /><circle cx="10" cy="18" r="1.6" fill={color} /></svg>
);
export const IconMinus = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M5 12h14" /></svg>
);
export const IconImagePlus = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><rect x="3" y="4" width="14" height="14" rx="2" /><circle cx="8" cy="9.5" r="1.6" /><path d="M3 15l4-4 3.5 3.5L15 9" /><path d="M19 8v6M16 11h6" /></svg>
);
export const IconCalendar = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M8 3v4M16 3v4M3.5 10h17" /></svg>
);
export const IconRefresh = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M4 12a8 8 0 0113.7-5.7L20 8" /><path d="M20 4v4h-4" /><path d="M20 12a8 8 0 01-13.7 5.7L4 16" /><path d="M4 20v-4h4" /></svg>
);
export const IconBag = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}><path d="M6 8h12l1 12a2 2 0 01-2 2H7a2 2 0 01-2-2z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>
);
export const IconCookie = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}>
        <path d="M12 3c.8 1.7 2.6 2.1 4.3 1.3.2 1.8 1.6 3.1 3.4 3.4A9 9 0 1112 3z" />
        <circle cx="9" cy="10.5" r="1" fill={color} />
        <circle cx="14" cy="9.5" r="1" fill={color} />
        <circle cx="15.5" cy="14" r="1" fill={color} />
        <circle cx="10.5" cy="15" r="1" fill={color} />
    </svg>
);
export const IconFriedEgg = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}>
        <path d="M4 13c0-3.6 2.8-7 6-7 1.9 0 2.6 1.4 4.1 1.8C16.9 8.2 19 9.8 19 12.5A5.5 5.5 0 0113.5 18H9a5 5 0 01-5-5z" />
        <circle cx="13" cy="12" r="2.5" fill={color} />
    </svg>
);
export const IconWrap = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}>
        <path d="M4 16c0-6 3.6-11 8-11s8 5 8 11" />
        <path d="M4 16h16" />
        <path d="M7.5 16c0-3 1.5-6.5 4.5-6.5s4.5 3.5 4.5 6.5" />
    </svg>
);
export const IconBowl = ({ size = 24, color = 'currentColor' }: P) => (
    <svg {...base(size, color)}>
        <path d="M4 12h16a8 7 0 01-16 0z" />
        <path d="M9 5.5c-.9.8-.9 1.7 0 2.5M13.2 5.5c-.9.8-.9 1.7 0 2.5" />
    </svg>
);
