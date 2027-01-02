import React from 'react';
import { C } from '../theme';
import { IconBedSolid, IconBuildingSolid, IconCard, IconUser } from './Icons';

export type NavId = 'home' | 'book' | 'payments' | 'profile';

type Props = { active: NavId; onChange: (n: NavId) => void };

const ITEMS: { id: NavId; label: string; icon: (c: string) => React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: (c) => <IconBuildingSolid size={20} color={c} /> },
    { id: 'book', label: 'Book', icon: (c) => <IconBedSolid size={20} color={c} /> },
    { id: 'payments', label: 'Payments', icon: (c) => <IconCard size={20} color={c} /> },
    { id: 'profile', label: 'Profile', icon: (c) => <IconUser size={20} color={c} /> },
];

export const BottomNav = ({ active, onChange }: Props) => (
    <nav
        aria-label="Main"
        className="app-bottom-nav"
        style={{
            position: 'fixed',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            maxWidth: 430,
            background: '#fff',
            borderTop: `1px solid ${C.line}`,
            boxShadow: '0 -2px 10px rgba(16,24,40,0.03)',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            padding: '5px env(safe-area-inset-right, 0px) calc(7px + env(safe-area-inset-bottom, 0px)) env(safe-area-inset-left, 0px)',
            zIndex: 5,
        }}
    >
        {ITEMS.map((it) => {
            const on = it.id === active;
            const color = on ? C.orangeBtn : '#8b90a0';
            return (
                <button
                    key={it.id}
                    onClick={() => onChange(it.id)}
                    aria-current={on ? 'page' : undefined}
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 2,
                        fontFamily: 'inherit',
                        color,
                        fontWeight: on ? 600 : 500,
                        fontSize: 10.5,
                        minHeight: 42,
                        padding: '2px 0',
                        touchAction: 'manipulation',
                    }}
                >
                    {it.icon(color)}
                    {it.label}
                </button>
            );
        })}
    </nav>
);
