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
