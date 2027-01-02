import React from 'react';

export const APP_NAME = 'My Poshtell';

export const Logo = ({ size = 56 }: { size?: number }) => (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
        <svg width={size} height={size * 0.78} viewBox="0 0 64 50" fill="none" stroke="#1d1f2b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="My Poshtell logo">
            <path d="M6 23L32 4l26 19" />
            <path d="M12 21v25h40V21" />
            <path d="M22 46V29M32 46V27M42 46V29" />
            <path d="M17 36.5h30" />
            <path d="M26 19.5h12" />
        </svg>
        <span style={{ fontSize: Math.max(8.5, size * 0.21), fontWeight: 700, letterSpacing: Math.max(1.2, size * 0.04), color: '#1d1f2b', whiteSpace: 'nowrap', lineHeight: 1 }}>MY POSHTELL</span>
    </div>
);
