import React from 'react';
import { SUPPORT_OFFICE } from '../data/hostelContacts';
import { C, S } from '../theme';
import { IconBack, IconChevronRight, IconClock, IconMail, IconPhone, IconPin } from './Icons';

type Props = { onBack: () => void };

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
    <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 0.7, color: '#8a8f9e', margin: '18px 0 8px' }}>
        {children}
    </div>
);

const IconBox = ({ children }: { children: React.ReactNode }) => (
    <div
        aria-hidden="true"
        style={{
            width: 38,
            height: 38,
            borderRadius: 11,
            background: '#fff1e8',
            border: '1px solid #fae2d4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flex: '0 0 auto',
        }}
    >
        {children}
    </div>
);

export const SupportOffice = ({ onBack }: Props) => (
    <div style={{ ...S.scroll, paddingBottom: 'calc(28px + env(safe-area-inset-bottom, 0px))' }}>
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 'calc(14px + env(safe-area-inset-top, 0px)) 14px 10px',
            }}
        >
            <button
                aria-label="Back"
                onClick={onBack}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.orangeBtn, display: 'flex' }}
            >
                <IconBack size={21} color={C.orangeBtn} />
            </button>
            <h1 style={{ ...S.h1, fontSize: 17 }}>{SUPPORT_OFFICE.title}</h1>
        </div>

        <div style={S.pad}>
            <p style={{ margin: '2px 0 4px', color: C.muted, fontSize: 12.5 }}>
                We&apos;re here to help — reach us anytime.
            </p>

            <SectionTitle>CONTACT US</SectionTitle>
            <a
                href={`tel:${SUPPORT_OFFICE.phoneHref}`}
                style={{
                    ...S.card,
                    borderRadius: 14,
                    padding: '13px 13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    textDecoration: 'none',
                    color: C.ink,
                }}
            >
                <IconBox><IconPhone size={18} color={C.orangeBtn} /></IconBox>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: '#8a8f9e', fontWeight: 500 }}>Tap to call</div>
                    <div style={{ fontWeight: 700, fontSize: 14.5, marginTop: 1 }}>{SUPPORT_OFFICE.phoneDisplay}</div>
                </div>
                <IconChevronRight size={16} color={C.orangeBtn} />
            </a>

            <SectionTitle>EMAIL US</SectionTitle>
            <div style={{ display: 'grid', gap: 9 }}>
                <a
                    href={`mailto:${SUPPORT_OFFICE.admissionEmail}`}
                    style={{
                        ...S.card,
                        borderRadius: 14,
                        padding: '13px 13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        textDecoration: 'none',
                        color: C.ink,
                    }}
                >
                    <IconBox><IconMail size={18} color={C.orangeBtn} /></IconBox>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, color: '#8a8f9e', fontWeight: 500 }}>Admission &amp; registration</div>
                        <div style={{ fontWeight: 700, fontSize: 14, marginTop: 1, wordBreak: 'break-all' }}>{SUPPORT_OFFICE.admissionEmail}</div>
                    </div>
                    <IconChevronRight size={16} color={C.orangeBtn} />
                </a>
                <a
                    href={`mailto:${SUPPORT_OFFICE.supportEmail}`}
                    style={{
                        ...S.card,
                        borderRadius: 14,
                        padding: '13px 13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        textDecoration: 'none',
                        color: C.ink,
                    }}
                >
                    <IconBox><IconMail size={18} color={C.orangeBtn} /></IconBox>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 11, color: '#8a8f9e', fontWeight: 500 }}>General support &amp; enquiries</div>
                        <div style={{ fontWeight: 700, fontSize: 14, marginTop: 1, wordBreak: 'break-all' }}>{SUPPORT_OFFICE.supportEmail}</div>
                    </div>
                    <IconChevronRight size={16} color={C.orangeBtn} />
                </a>
            </div>

            <SectionTitle>OFFICE HOURS</SectionTitle>
            <div style={{ ...S.card, borderRadius: 14, padding: '13px 13px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <IconBox><IconClock size={18} color={C.orangeBtn} /></IconBox>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: '#8a8f9e', fontWeight: 500 }}>{SUPPORT_OFFICE.weekendHours}</div>
                    <div style={{ fontWeight: 700, fontSize: 14, marginTop: 1 }}>{SUPPORT_OFFICE.weekdayHours}</div>
                </div>
            </div>

            <SectionTitle>OUR LOCATION</SectionTitle>
            <a
                href={SUPPORT_OFFICE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                    ...S.card,
                    borderRadius: 14,
                    padding: '13px 13px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    textDecoration: 'none',
                    color: C.ink,
                }}
            >
                <IconBox><IconPin size={18} color={C.orangeBtn} /></IconBox>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, color: '#8a8f9e', fontWeight: 500 }}>Tap to open in Maps</div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 2, lineHeight: 1.4 }}>
                        {SUPPORT_OFFICE.locationName}
                        <br />
                        {SUPPORT_OFFICE.address}
                    </div>
                </div>
                <div style={{ marginTop: 2 }}>
                    <IconChevronRight size={16} color={C.orangeBtn} />
                </div>
            </a>
        </div>
    </div>
);
