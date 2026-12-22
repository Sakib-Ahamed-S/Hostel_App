import React, { useState } from 'react';
import { C, S } from '../theme';
import { IconBack, IconDocument } from './Icons';

type Policy = { title: string; body: string[] };

const POLICIES: Policy[] = [
    {
        title: 'Harassment Policy',
        body: [
            'The hostel maintains a zero-tolerance stance on harassment of any kind, including verbal, physical, sexual or online harassment between residents, staff or visitors.',
            "Any resident who experiences or witnesses harassment should report it immediately to the warden or hostel office; all reports are reviewed confidentially.",
            'Confirmed violations can lead to a warning, suspension of hostel privileges, or termination of residence depending on severity.',
        ],
    },
    {
        title: 'No-Smoking Policy',
        body: [
            'Smoking, vaping and the use of tobacco products are prohibited inside rooms, corridors, stairwells, lifts and all indoor common areas.',
            'Designated outdoor smoking areas, if provided, will be marked by the hostel office.',
            'Repeated violations may result in a fine and, for persistent breaches, a review of the resident\u2019s continued stay.',
        ],
    },
    {
        title: 'Noise Policy & Quiet Hours',
        body: [
            'Quiet hours are observed from 10:00 PM to 6:00 AM on weekdays and 11:00 PM to 7:00 AM on weekends.',
            'Loud music, parties and amplified sound are not permitted in rooms or common areas at any time without prior written approval from the hostel office.',
            'Residents disturbing others repeatedly may be asked to change rooms or face disciplinary action.',
        ],
    },
    {
        title: 'Policy for Moving In & Out',
        body: [
            'Move-in and move-out must be scheduled with the hostel office at least 48 hours in advance.',
            'A room inspection is carried out at move-in and move-out to record the condition of furniture and fittings.',
            'Any damage beyond normal wear and tear found at move-out will be charged against the security deposit.',
        ],
    },
    {
        title: 'Policy on Gambling',
        body: [
            'Gambling in any form, including card games for money, betting pools and online betting conducted from hostel premises, is strictly prohibited.',
            'Items or money used in a gambling activity discovered on the premises may be confiscated.',
            'Repeated involvement in gambling activities is grounds for disciplinary review.',
        ],
    },
    {
        title: 'Policy on Physical Violence, Threats & Other Disruptions',
        body: [
            'Physical violence, threats of violence, or intimidation against any resident, staff member or visitor will not be tolerated under any circumstance.',
            'Any incident must be reported to hostel security or the warden immediately; serious matters may also be referred to the institution\u2019s disciplinary committee or the police.',
            'A single confirmed incident of violence can result in immediate suspension of residence pending investigation.',
        ],
    },
    {
        title: 'Policy on Throwing Objects',
        body: [
            'Throwing any object from windows, balconies or corridors is strictly prohibited due to the safety risk it poses to people and property below.',
            'This includes water balloons, food waste, bottles and any other item, regardless of intent.',
            'Violations are treated as a safety matter and may result in a fine or disciplinary action.',
        ],
    },
    {
        title: 'Respecting the Privacy of Others',
        body: [
            'Residents must respect the privacy of roommates and neighbours, including knocking before entering a shared room and not sharing another resident\u2019s personal information or images without consent.',
            'Recording or photographing another resident without their consent, especially in private areas such as rooms, washrooms or changing areas, is strictly prohibited.',
            'Violations of this policy are treated as serious misconduct.',
        ],
    },
    {
        title: 'Residence Terms: Withdrawals & Closure',
        body: [
            'A resident wishing to withdraw from hostel accommodation must submit a move-out request through the app or hostel office, specifying the intended date.',
            'Refunds of hostel fees, where applicable, follow the institution\u2019s published refund schedule based on the notice period given.',
            'The hostel may close a resident\u2019s accommodation for serious or repeated policy violations, non-payment of fees, or at the end of an academic term.',
        ],
    },
    {
        title: 'Resident Conduct Policy',
        body: [
            'Residents are expected to behave courteously towards staff, fellow residents and visitors at all times.',
            'Damage to hostel property, unauthorised modifications to rooms, and bringing prohibited items (such as electrical heaters or open flames) onto the premises are not permitted.',
            'Consistent disregard for hostel rules may lead to probation or termination of residence.',
        ],
    },
    {
        title: 'Solicitation Policy',
        body: [
            'Door-to-door selling, canvassing or soliciting donations within the hostel premises requires prior written approval from the hostel office.',
            'Unapproved solicitation, including by outside vendors or organisations, is not permitted.',
            'Residents are encouraged to report unapproved solicitation to hostel security.',
        ],
    },
    {
        title: 'Policy on Distribution',
        body: [
            'Distribution of pamphlets, flyers or promotional material within the hostel requires prior approval from the hostel office.',
            'Material that is commercial, political or otherwise unrelated to hostel or institutional activity will not be approved for distribution.',
            'Unauthorised distribution may be removed without notice.',
        ],
    },
    {
        title: 'Grievance Redressal Policy',
        body: [
            'Residents may raise a grievance regarding hostel facilities, staff conduct, or fellow residents through the hostel office or warden.',
            'Grievances are acknowledged within 48 hours and typically resolved within 7 working days, depending on complexity.',
            'Serious grievances, including those related to safety or harassment, are escalated to the institution\u2019s grievance committee.',
        ],
    },
    {
        title: 'Delivery & Package Handling Policy',
        body: [
            'Food and package deliveries are accepted at the designated reception point only; delivery personnel are not permitted beyond the lobby.',
            'Residents are notified when a delivery arrives and are expected to collect it within a reasonable time.',
            'The hostel is not responsible for the condition or contents of third-party deliveries.',
        ],
    },
    {
        title: 'Lift & Common Area Usage Policy',
        body: [
            'Lifts should be used considerately; overloading, holding doors for extended periods, or moving heavy furniture without prior notice to staff is discouraged.',
            'Common areas such as lounges, study rooms and dining areas should be left clean after use and are not to be used for private parties without permission.',
            'Priority use of lifts is given to residents with mobility needs and during scheduled move-in or move-out.',
        ],
    },
    {
        title: 'Security & Surveillance Policy',
        body: [
            'CCTV cameras operate in common areas, corridors, entrances and exits for the safety of residents; cameras are not placed in rooms or washrooms.',
            'All visitors must register at the security desk and carry a visitor pass while on the premises.',
            'Footage is retained for a limited period and may be reviewed in connection with a reported incident or security concern.',
        ],
    },
    {
        title: 'Social Media & Digital Responsibility Policy',
        body: [
            'Residents are expected to represent the hostel responsibly online and should not post content that identifies or embarrasses another resident without their consent.',
            "Sharing another resident's personal information, photos, or hostel documents such as ID cards or agreements online is prohibited.",
            'Cyberbullying or harassment of a fellow resident through social media or messaging platforms is treated with the same seriousness as in-person harassment.',
        ],
    },
];

type Props = { onBack: () => void };

export const Legal = ({ onBack }: Props) => {
    const [open, setOpen] = useState<Policy | null>(null);

    if (open) {
        return (
            <div style={{ ...S.scroll, paddingBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                    <button aria-label="Back" onClick={() => setOpen(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                        <IconBack size={26} />
                    </button>
                    <h1 style={{ ...S.h1, fontSize: 19 }}>{open.title}</h1>
                </div>
                <div style={{ ...S.pad, display: 'grid', gap: 12 }}>
                    {open.body.map((para, i) => (
                        <p key={i} style={{ margin: 0, lineHeight: 1.6 }}>
                            {para}
                        </p>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div style={{ ...S.scroll, paddingBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>Hostel Rules &amp; Policies</h1>
            </div>
            <div style={{ ...S.pad, display: 'grid', gap: 12 }}>
                {POLICIES.map((p) => (
                    <button
                        key={p.title}
                        onClick={() => setOpen(p)}
                        style={{ background: C.orangeBtn, color: '#fff', border: 'none', borderRadius: 16, padding: '18px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, cursor: 'pointer', fontFamily: 'inherit', fontSize: 16, fontWeight: 600, textAlign: 'left' }}
                    >
                        {p.title}
                        <IconDocument size={22} color="#fff" />
                    </button>
                ))}
            </div>
        </div>
    );
};
