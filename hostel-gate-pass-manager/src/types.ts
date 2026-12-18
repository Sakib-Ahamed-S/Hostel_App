export type Student = {
    id: string;
    name: string;
    tower: string;
    room: string;
    bed: string;
    phone: string;
};

export type PassStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export type PassType = 'Day Out Pass' | 'Night Out Pass' | 'Home Visit' | 'Medical';

export type GatePass = {
    id: string;
    studentId: string;
    studentName: string;
    tower: string;
    room: string;
    type: PassType;
    reason: string;
    outAt: string;
    returnAt: string;
    status: PassStatus;
    createdAt: string;
    approvedAt?: string;
    checkedOutAt?: string;
    checkedInAt?: string;
};

export type Tab = 'home' | 'book';
