import React, { useState } from 'react';
import { Student } from '../types';
import { EMERGENCY_CONTACTS, fullTowerName, HOSTEL_WARDENS } from '../data/hostelContacts';
import { saveSosAlert } from '../store';
import { C, formatBed, S, toLocalInput } from '../theme';
import { IconAlertTriangle, IconBack, IconClose, IconShield, IconUser } from './Icons';

type Props = {
    student: Student;
    onBack: () => void;
};

export const EmergencySos = ({ student, onBack }: Props) => {
    const [sosOpen, setSosOpen] = useState(false);
    const [sosStatus, setSosStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
    const [locationText, setLocationText] = useState('');

    const triggerSos = async () => {
        setSosOpen(true);
        setSosStatus('sending');

        let loc = '';
        if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
            try {
                const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
                    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3500, enableHighAccuracy: true })
                );
                loc = `https://maps.google.com/?q=${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
                setLocationText(loc);
            } catch {
                /* proceed without GPS */
            }
        }

        try {
            await saveSosAlert({
                id: `sos-${Date.now()}`,
                studentId: student.id,
                studentName: student.name || student.username,
                tower: student.tower,
                room: student.room,
                bed: student.bed,
                phone: student.phone,
                locationText: loc,
                createdAt: toLocalInput(new Date()),
            });
        } catch {
            /* still keep instant calling/SMS options working */
        } finally {
            setSosStatus('sent');
        }
    };

    const sosMessage = encodeURIComponent(
        `SOS EMERGENCY! I need immediate help.\nName: ${student.name || student.username}\nStay: ${fullTowerName(student.tower)}, Room ${student.room || '-'}, ${formatBed(student.bed) || '-'}\nPhone: ${student.phone || '-'}${locationText ? `\nLocation: ${locationText}` : ''}`
    );

    const assignedWarden = student.wardenPhone || EMERGENCY_CONTACTS[0].phone;

    const contactIcon = (id: string) => {
        if (id === 'warden') return <IconUser size={17} color={C.orangeBtn} />;
        if (id === 'security') return <IconShield size={17} color={C.orangeBtn} />;
        if (id === 'medical') return <span style={{ fontSize: 16, fontWeight: 800, color: C.orangeBtn, lineHeight: 1 }}>+</span>;
        if (id === 'police') return <IconShield size={17} color="#c82323" />;
        if (id === 'fire') return <span style={{ fontSize: 15, color: '#c82323', lineHeight: 1 }}>&#x1F692;</span>;
        return <span style={{ fontSize: 18, fontWeight: 800, color: '#c82323', lineHeight: 1 }}>*</span>;
    };

    return (
        <div style={{ ...S.scroll, paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))' }}>
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 'calc(14px + env(safe-area-inset-top, 0px)) 14px 12px',
                }}
            >
                <button
                    aria-label="Back"
                    onClick={onBack}
                    style={{ position: 'absolute', left: 10, bottom: 7, background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}
                >
                    <IconBack size={21} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 17 }}>SOS Emergency</h1>
            </div>

            <div style={S.pad}>
                <div
                    style={{
                        background: '#fff7e6',
                        border: '1px solid #f6d59c',
                        borderRadius: 12,
                        padding: '10px 12px',
                        display: 'flex',
                        gap: 9,
                        alignItems: 'flex-start',
                        fontSize: 11.5,
                        color: '#5c4016',
                        lineHeight: 1.4,
                    }}
                >
                    <span style={{ flex: '0 0 auto', marginTop: 1 }}>
                        <IconAlertTriangle size={16} color={C.orangeBtn} />
                    </span>
                    <span>Use SOS only in genuine emergencies. Misuse may result in disciplinary action.</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center', padding: '30px 0 26px' }}>
                    <button
                        onClick={triggerSos}
                        style={{
                            width: 152,
                            height: 152,
                            borderRadius: '50%',
                            border: 'none',
                            background: 'radial-gradient(circle at 38% 34%, #e53935 0%, #c62828 100%)',
                            color: '#fff',
                            boxShadow: '0 0 0 12px rgba(211,47,47,0.08), 0 0 28px rgba(211,47,47,0.34)',
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 5,
                            touchAction: 'manipulation',
                        }}
                    >
                        <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: 2.5, lineHeight: 1 }}>SOS</span>
                        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2.2, opacity: 0.92 }}>PRESS</span>
                    </button>
                </div>

                <h2 style={{ margin: '0 0 9px', fontSize: 15.5, fontWeight: 700, color: C.ink }}>Hostel Wardens</h2>
                <div style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 14, overflow: 'hidden' }}>
                    {HOSTEL_WARDENS.map((w, i) => (
                        <a
                            key={w.name}
                            href={`tel:${w.phone}`}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 11,
                                padding: '11px 13px',
                                borderTop: i > 0 ? `1px solid ${C.line}` : 'none',
                                textDecoration: 'none',
                                color: C.ink,
                            }}
                        >
                            <div
                                aria-hidden="true"
                                style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: '50%',
                                    background: '#fff0e6',
                                    color: C.orangeBtn,
                                    fontWeight: 700,
                                    fontSize: 14,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flex: '0 0 auto',
                                }}
                            >
                                {w.name.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: 13 }}>{w.name}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2, flexWrap: 'wrap' }}>
                                    <span style={{ background: '#fff0e6', color: C.orangeBtn, fontSize: 9.5, fontWeight: 700, padding: '1px 7px', borderRadius: 999 }}>
                                        {w.role}
                                    </span>
                                    <span style={{ fontSize: 10.5, color: '#8a8f9e' }}>{w.place}</span>
                                </div>
                                <div style={{ fontSize: 11.5, color: C.muted, marginTop: 2 }}>{w.phone}</div>
                            </div>
                        </a>
                    ))}
                </div>

                <h2 style={{ margin: '18px 0 9px', fontSize: 15.5, fontWeight: 700, color: C.ink }}>Emergency Contacts</h2>
                <div style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 14, overflow: 'hidden' }}>
                    {EMERGENCY_CONTACTS.map((c, i) => (
                        <div
                            key={c.id}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 11,
                                padding: '11px 13px',
                                borderTop: i > 0 ? `1px solid ${C.line}` : 'none',
                            }}
                        >
                            <div
                                aria-hidden="true"
                                style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: 10,
                                    background: c.urgent ? '#fdecec' : '#fff0e6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flex: '0 0 auto',
                                }}
                            >
                                {contactIcon(c.id)}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontWeight: 700, fontSize: 13 }}>{c.label}</div>
                                <div style={{ fontSize: 11.5, color: C.muted }}>{c.phone}</div>
                            </div>
                            <a
                                href={`tel:${c.phone.replace(/\s+/g, '')}`}
                                style={{
                                    background: c.urgent ? '#c82323' : C.orangeBtn,
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: 12,
                                    padding: '6px 16px',
                                    borderRadius: 999,
                                    textDecoration: 'none',
                                    flex: '0 0 auto',
                                }}
                            >
                                Call
                            </a>
                        </div>
                    ))}
                </div>
            </div>

            {sosOpen && (
                <div
                    onClick={() => setSosOpen(false)}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(15,17,23,0.6)', zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{ background: '#fff', borderRadius: 20, padding: 18, width: '100%', maxWidth: 380 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#c62828', fontWeight: 700, fontSize: 16 }}>
                                <IconAlertTriangle size={20} color="#c62828" />
                                SOS Alert {sosStatus === 'sending' ? 'Sending...' : 'Activated'}
                            </div>
                            <button aria-label="Close" onClick={() => setSosOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, padding: 4 }}>
                                <IconClose size={20} />
                            </button>
                        </div>
                        <p style={{ fontSize: 12.5, color: C.muted, margin: '10px 0 14px', lineHeight: 1.45 }}>
                            {sosStatus === 'sending'
                                ? 'Logging your emergency alert and grabbing your location...'
                                : `Alert logged with your stay details (${fullTowerName(student.tower)}, Room ${student.room || '-'}${student.bed ? ', ' + formatBed(student.bed) : ''}). Use the instant options below to reach help right now.`}
                        </p>
                        <div style={{ display: 'grid', gap: 9 }}>
                            <a
                                href={`tel:${assignedWarden.replace(/\s+/g, '')}`}
                                style={{ ...S.btn, background: '#c62828', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
                            >
                                Call Warden Now
                            </a>
                            <a
                                href={`tel:+919876500001`}
                                style={{ ...S.btn, background: C.orangeBtn, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
                            >
                                Call Hostel Security
                            </a>
                            <a
                                href={`sms:${assignedWarden.replace(/\s+/g, '')}?body=${sosMessage}`}
                                style={{ ...S.btnOutline, textDecoration: 'none' }}
                            >
                                Send SOS SMS with Room &amp; Location
                            </a>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                <a
                                    href="tel:100"
                                    style={{ textAlign: 'center', borderRadius: 999, padding: '10px 8px', background: '#fdecec', color: '#c62828', fontWeight: 700, fontSize: 12.5, textDecoration: 'none' }}
                                >
                                    Police (100)
                                </a>
                                <a
                                    href="tel:108"
                                    style={{ textAlign: 'center', borderRadius: 999, padding: '10px 8px', background: '#fdecec', color: '#c62828', fontWeight: 700, fontSize: 12.5, textDecoration: 'none' }}
                                >
                                    Ambulance (108)
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
