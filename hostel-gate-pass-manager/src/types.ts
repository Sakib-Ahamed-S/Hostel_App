export type Student = {
    id: string; // = username, unique
    username: string;
    password: string;
    name: string;
    tower: string;
    room: string;
    bed: string;
    phone: string;
    usn: string;
    course: string;
    gender: string;
    bloodGroup: string;
    dob: string;
    email: string;
    aadhaarNumber: string;
    parentName: string;
    parentMobile: string;
    parentEmail: string;
    localGuardian: string;
    emergencyContact: string;
    address: string;
    agreementStart: string;
    agreementEnd: string;
    moveInDate: string;
    moveOutDate: string;
    photoDataUrl: string;
    autoApprove?: boolean;
    sharingTier?: string;
    wardenName?: string;
    wardenPhone?: string;
};

export type SharingTier = 'Two Tier' | 'Three Tier' | 'Four Tier';

export type ManualRoommate = {
    id: string;
    ownerStudentId: string;
    tower: string;
    room: string;
    name: string;
    bed: string;
    phone: string;
    course: string;
    addedBy: 'admin' | 'student';
    createdAt?: string;
};

export type NoticeCategory = 'General' | 'Urgent' | 'Maintenance' | 'Event' | 'Mess';

export type Notice = {
    id: string;
    title: string;
    body: string;
    category: NoticeCategory;
    pinned?: boolean;
    createdAt: string;
};

export type SosAlert = {
    id: string;
    studentId: string;
    studentName: string;
    tower: string;
    room: string;
    bed: string;
    phone: string;
    locationText?: string;
    createdAt: string;
};

export type PassStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export type PassType =
    | 'Day Out Pass'
    | 'Overnight Pass'
    | 'Vacation Leave Pass'
    | 'Medical Pass'
    | 'Academic Pass'
    | 'Regular Commuter Pass';

export type GatePass = {
    id: string;
    studentId: string;
    studentName: string;
    tower: string;
    room: string;
    type: PassType;
    destination: string;
    reason: string;
    emergencyContact: string;
    outAt: string; // ISO local datetime, e.g. 2026-12-17T15:50
    returnAt: string;
    status: PassStatus;
    createdAt: string;
    approvedAt?: string;
    checkedOutAt?: string;
    checkedInAt?: string;
};

export type PaymentCategory = 'Hostel Fee' | 'Mess Fee';
export type PaymentStatus = 'Confirmed' | 'Pending';

export type PaymentTxn = {
    id: string;
    studentId: string;
    category: PaymentCategory;
    label: string;
    amount: number;
    status: PaymentStatus;
    date: string; // yyyy-mm-dd
};

export type LaundryStatus = 'Requested' | 'In Progress' | 'Ready' | 'Collected';

export type LaundryRequest = {
    id: string;
    studentId: string;
    items: string;
    bagCount: number;
    requestedAt: string; // ISO datetime
    status: LaundryStatus;
};

export type SimpleRequestKind = 'Room Change' | 'Move-Out';

export type SimpleRequest = {
    id: string;
    studentId: string;
    kind: SimpleRequestKind;
    details: string;
    createdAt: string;
    status: 'Submitted' | 'Reviewed';
};

export type ComplaintCategory = 'Housekeeping' | 'Electrical' | 'Plumbing' | 'Internet / Wi-Fi' | 'Access / Security' | 'Other';
export type ComplaintStatus = 'Open' | 'In Progress' | 'Resolved';

export type Complaint = {
    id: string;
    ref: string; // short display reference, e.g. REQ-1B7A4F
    studentId: string;
    tower: string;
    room: string;
    bed: string;
    category: ComplaintCategory;
    description: string;
    status: ComplaintStatus;
    createdAt: string; // ISO datetime
};

export type VisitorRelationship = 'Father' | 'Mother' | 'Brother' | 'Sister' | 'Uncle' | 'Aunt' | 'Guardian' | 'Friend' | 'Other';
export type VisitorIdProof = 'Aadhaar' | 'Driving License' | 'Voter ID' | 'Passport' | 'Other';
export type VisitorPassStatus = 'Pending Warden' | 'Pending GM' | 'Approved' | 'Rejected';

export type VisitorPass = {
    id: string;
    studentId: string;
    visitorName: string;
    relationship: VisitorRelationship;
    visitorMobile: string;
    idProofType: VisitorIdProof;
    idProofNumber: string;
    outAt: string; // ISO local datetime
    visitorCount: number;
    purpose: string;
    photoDataUrl: string;
    status: VisitorPassStatus;
    createdAt: string; // ISO datetime
};

export type AppConfig = {
    id: string;
    minVersionCode: number;
    latestVersionCode: number;
    latestVersionName: string;
    downloadUrl: string;
    updateMessage: string;
};

export type Tab = 'home' | 'book';
