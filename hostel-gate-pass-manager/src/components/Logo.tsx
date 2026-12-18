import React from 'react';

export const APP_NAME = 'My Poshtell';

export const Logo = ({ size = 56 }: { size?: number }) => (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <svg width={size} height={size * 0.8} viewBox="0 0 64 52" fill="none" stroke="#1d1f2b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="My Poshtell logo">
            <path d="M6 24L32 5l26 19" />
            <path d="M12 22v26h40V22" />
            <path d="M22 48V30M32 48V28M42 48V30" />
            <path d="M17 38h30" />
            <path d="M26 20h12" />
        </svg>
        <span style={{ fontSize: Math.max(11, size * 0.24), fontWeight: 600, letterSpacing: size * 0.08, color: '#1d1f2b', whiteSpace: 'nowrap' }}>MY POSHTELL</span>
    </div>
);
