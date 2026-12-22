import React, { useState } from 'react';
import { C, S } from '../theme';
import { IconBack } from './Icons';

export type Meal = { name: string; time: string; items: string[] };
export type DayMenu = { day: string; meals: Meal[] };

export const MENU: DayMenu[] = [
    {
        day: 'Sun',
        meals: [
            { name: 'Breakfast', time: '7:00 AM - 9:00 AM', items: ['Poori Masala', 'Semiya Upma', 'Coffee - Tea - Milk'] },
            { name: 'Lunch', time: '12:30 PM - 2:30 PM', items: ['Paneer Butter Masala', 'Dal Fry', 'Chapati', 'Jeera Rice', 'Rasam', 'Curd', 'Gulab Jamun'] },
            { name: 'Dinner', time: '7:00 PM - 9:00 PM', items: ['Veg Pulao', 'Raita', 'Mixed Veg Curry', 'Papad', 'Fruit Custard'] },
        ],
    },
    {
        day: 'Mon',
        meals: [
            { name: 'Breakfast', time: '7:00 AM - 9:00 AM', items: ['Bisi Bele Bath - Kara Boondi', 'Bread Jam', 'Coffee - Tea - Milk'] },
            { name: 'Lunch', time: '12:30 PM - 2:30 PM', items: ['Bhindi Masala', 'Dal Double Tadka / Sambar', 'Chapati', 'Steamed Rice', 'Rasam', 'Buttermilk', 'Fryums - Pickle'] },
            { name: 'Dinner', time: '7:00 PM - 9:00 PM', items: ['Salad', 'Baingan Masala', 'Mili Juli Dal', 'Chapati - Steamed Rice', 'Rasam', 'Curd', 'Pickle', 'Sweet'] },
        ],
    },
    {
        day: 'Tue',
        meals: [
            { name: 'Breakfast', time: '7:00 AM - 9:00 AM', items: ['Set Dosa - Chutney', 'Cornflakes - Milk', 'Coffee - Tea - Milk'] },
            { name: 'Lunch', time: '12:30 PM - 2:30 PM', items: ['Cabbage Poriyal', 'Sambar', 'Chapati', 'Steamed Rice', 'Rasam', 'Curd', 'Pickle'] },
            { name: 'Dinner', time: '7:00 PM - 9:00 PM', items: ['Salad', 'Chana Masala', 'Dal Tadka', 'Chapati - Jeera Rice', 'Rasam', 'Curd', 'Sweet'] },
        ],
    },
    {
        day: 'Wed',
        meals: [
            { name: 'Breakfast', time: '7:00 AM - 9:00 AM', items: ['Idli - Sambar - Chutney', 'Boiled Egg (on request)', 'Coffee - Tea - Milk'] },
            { name: 'Lunch', time: '12:30 PM - 2:30 PM', items: ['Aloo Gobi', 'Dal Fry', 'Chapati', 'Steamed Rice', 'Rasam', 'Buttermilk'] },
            { name: 'Dinner', time: '7:00 PM - 9:00 PM', items: ['Salad', 'Veg Kurma', 'Mixed Dal', 'Chapati - Rice', 'Rasam', 'Curd'] },
        ],
    },
    {
        day: 'Thu',
        meals: [
            { name: 'Breakfast', time: '7:00 AM - 9:00 AM', items: ['Rava Kesari - Chow Chow Bath', 'Bread Butter', 'Coffee - Tea - Milk'] },
            { name: 'Lunch', time: '12:30 PM - 2:30 PM', items: ['Mixed Veg Curry', 'Sambar', 'Chapati', 'Steamed Rice', 'Rasam', 'Curd', 'Pickle'] },
            { name: 'Dinner', time: '7:00 PM - 9:00 PM', items: ['Salad', 'Palak Paneer', 'Dal Tadka', 'Chapati - Rice', 'Rasam', 'Curd', 'Sweet'] },
        ],
    },
    {
        day: 'Fri',
        meals: [
            { name: 'Breakfast', time: '7:00 AM - 9:00 AM', items: ['Vada - Sambar - Chutney', 'Corn Flakes', 'Coffee - Tea - Milk'] },
            { name: 'Lunch', time: '12:30 PM - 2:30 PM', items: ['Kadai Vegetable', 'Dal Fry', 'Chapati', 'Steamed Rice', 'Rasam', 'Buttermilk', 'Papad'] },
            { name: 'Dinner', time: '7:00 PM - 9:00 PM', items: ['Salad', 'Veg Biryani', 'Raita', 'Pickle', 'Fruit Bowl'] },
        ],
    },
    {
        day: 'Sat',
        meals: [
            { name: 'Breakfast', time: '7:00 AM - 9:00 AM', items: ['Masala Dosa - Chutney', 'Bread Jam', 'Coffee - Tea - Milk'] },
            { name: 'Lunch', time: '12:30 PM - 2:30 PM', items: ['Gobi Manchurian (dry)', 'Fried Rice', 'Sambar Rice', 'Rasam', 'Curd', 'Pickle'] },
            { name: 'Dinner', time: '7:00 PM - 9:00 PM', items: ['Salad', 'Rajma', 'Jeera Rice - Chapati', 'Rasam', 'Curd', 'Sweet'] },
        ],
    },
];

type Props = { onBack: () => void; initialDayIndex: number };

export const MessMenu = ({ onBack, initialDayIndex }: Props) => {
    const [dayIdx, setDayIdx] = useState(Math.min(Math.max(initialDayIndex, 0), 6));
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const dates = MENU.map((_, i) => {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        return d.getDate();
    });
    const menu = MENU[dayIdx];

    return (
        <div style={{ ...S.scroll, paddingBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 'calc(18px + env(safe-area-inset-top, 0px)) 16px 18px' }}>
                <button aria-label="Back" onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: C.ink }}>
                    <IconBack size={26} />
                </button>
                <h1 style={{ ...S.h1, fontSize: 22 }}>Mess Menu</h1>
            </div>
            <div style={{ ...S.pad, display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
                {MENU.map((d, i) => {
                    const on = i === dayIdx;
                    return (
                        <button
                            key={d.day}
                            onClick={() => setDayIdx(i)}
                            style={{ flex: '0 0 auto', minWidth: 64, borderRadius: 14, padding: '10px 6px', fontFamily: 'inherit', cursor: 'pointer', background: on ? C.orangeBtn : '#fff', color: on ? '#fff' : C.orange, border: `1px solid ${on ? C.orangeBtn : C.orangeSoft}` }}
                        >
                            <div style={{ fontWeight: 700, fontSize: 14 }}>{d.day}</div>
                            <div style={{ fontSize: 13 }}>{dates[i]}</div>
                        </button>
                    );
                })}
            </div>
            <div style={{ ...S.pad, marginTop: 10, display: 'grid', gap: 16 }}>
                {menu.meals.map((m) => (
                    <section key={m.name} style={{ ...S.card, borderRadius: 18, borderColor: C.orangeSoft }}>
                        <div style={{ color: C.orange, fontWeight: 700, fontSize: 18 }}>{m.name}</div>
                        <div style={{ color: C.muted, fontSize: 13, marginBottom: 8 }}>({m.time})</div>
                        <ul style={{ margin: 0, paddingLeft: 18 }}>
                            {m.items.map((it) => (
                                <li key={it} style={{ marginBottom: 4 }}>
                                    {it}
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
                <p style={{ textAlign: 'center', color: C.muted, fontSize: 13 }}>Menus are subject to change without prior notice.</p>
            </div>
        </div>
    );
};
