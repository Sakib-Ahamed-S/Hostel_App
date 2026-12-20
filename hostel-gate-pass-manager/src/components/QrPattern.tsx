import React from 'react';

// A decorative, deterministic QR-style pattern (not a real scannable code -
// there is no laundry backend to scan it against). The same seed always
// draws the same pattern so a student's "code" looks stable across visits.
function seededRandom(seed: string): () => number {
    let h = 0;
    for (let i = 0; i < seed.length; i++) {
        h = (h * 31 + seed.charCodeAt(i)) | 0;
    }
    let state = h || 1;
    return () => {
        state = (state * 1103515245 + 12345) & 0x7fffffff;
        return (state % 1000) / 1000;
    };
}

export const QrPattern = ({ seed, size = 180 }: { seed: string; size?: number }) => {
    const cells = 17;
    const cell = size / cells;
    const rand = seededRandom(seed || 'hostel');
    const boxes: React.ReactNode[] = [];
    const isFinder = (r: number, c: number) =>
        (r < 5 && c < 5) || (r < 5 && c >= cells - 5) || (r >= cells - 5 && c < 5);

    for (let r = 0; r < cells; r++) {
        for (let c = 0; c < cells; c++) {
            if (isFinder(r, c)) continue;
            if (rand() > 0.56) {
                boxes.push(<rect key={`${r}-${c}`} x={c * cell} y={r * cell} width={cell} height={cell} fill="#1d1f2b" />);
            }
        }
    }

    const finder = (x: number, y: number) => (
        <g key={`f-${x}-${y}`}>
            <rect x={x} y={y} width={cell * 5} height={cell * 5} fill="#1d1f2b" />
            <rect x={x + cell} y={y + cell} width={cell * 3} height={cell * 3} fill="#fff" />
            <rect x={x + cell * 2} y={y + cell * 2} width={cell} height={cell} fill="#1d1f2b" />
        </g>
    );

    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Laundry QR code">
            <rect width={size} height={size} fill="#fff" />
            {boxes}
            {finder(0, 0)}
            {finder(cell * (cells - 5), 0)}
            {finder(0, cell * (cells - 5))}
        </svg>
    );
};
