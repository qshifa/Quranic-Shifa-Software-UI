// lib/mock-data.ts
import { 
    Patient, Appointment, InventoryItem, AuditLogEntry, User, Task, EducationalArticle, 
    Practitioner, UserRole, TokenSettings, BrandingSettings, AnnouncementSettings, RolePermissions, PermissionAction, AdditionalMember, TokenComponentType, TokenComponent
} from '../types';

const MOCK_PRACTITIONERS: Practitioner[] = [
    { id: 'PR001', name: 'Dr. Abdullah Al-Mamun', specialty: 'Ruqyah Shariah Specialist', email: 'dr.abdullah@shifa.center', phone: '01712345678', profilePictureUrl: 'https://i.pravatar.cc/150?u=practitioner1' },
    { id: 'PR002', name: 'Dr. Fatima Az-Zahra', specialty: 'Hijama & Ruqyah Therapist', email: 'dr.fatima@shifa.center', phone: '01812345678', profilePictureUrl: 'https://i.pravatar.cc/150?u=practitioner2' },
];

const MOCK_PATIENTS: Patient[] = [
    { id: 'P00123', name: 'আহমেদ আলী', age: 35, gender: 'Male', mobile: '01711223344', email: 'ahmed.ali@example.com', address: 'বাড়ি #৫, রোড #২, ধানমন্ডি, ঢাকা', emergencyContact: '01811223355', country: 'Bangladesh', hasPreviousRuqyah: true, previousExperience: 'অন্য এক জায়গা থেকে রুকইয়াহ করেছিলাম, কিছুটা উন্নতি হয়েছিলো।', profilePictureUrl: 'https://i.pravatar.cc/150?u=patient1', missedAppointmentCount: 1 },
    { id: 'P00124', name: 'ফারিয়া ইসলাম', age: 28, gender: 'Female', mobile: '01998877665', address: 'ব্লক-বি, হাউজিং এস্টেট, চট্টগ্রাম', emergencyContact: '01998877660', country: 'Bangladesh', hasPreviousRuqyah: false, profilePictureUrl: 'https://i.pravatar.cc/150?u=patient2' },
    { id: 'P00125', name: 'John Smith', age: 42, gender: 'Male', mobile: '01655443322', email: 'john.smith@example.com', address: '123 London St, London, UK', emergencyContact: '01655443322', country: 'Abroad', hasPreviousRuqyah: true, previousExperience: 'Did Ruqyah online, it was helpful.', profilePictureUrl: 'https://i.pravatar.cc/150?u=patient3' },
];

const today = new Date();
const tomorrow = new Date();
tomorrow.setDate(today.getDate() + 1);
const yesterday = new Date();
yesterday.setDate(today.getDate() - 1);

const MOCK_APPOINTMENTS: Appointment[] = [
    // Today's appointments
    { id: 'APP-101', patientId: 'P00123', patientName: 'আহমেদ আলী', date: today, slot: 1, time: 'সকাল ১০:০০', status: 'Completed', practitionerId: 'PR001', practitionerName: 'Dr. Abdullah Al-Mamun', serialNumber: 1, paymentStatus: 'Paid', amountPaid: 500, consultationFee: 500, diagnosis: 'Jinn Possession (minor)', practitionerInstructions: ['Daily Quran recitation', 'Play Ruqyah audio at home'] },
    { id: 'APP-102', patientId: 'P00124', patientName: 'ফারিয়া ইসলাম', date: today, slot: 2, time: 'সকাল ১০:২০', status: 'Checked-in', serialNumber: 2, paymentStatus: 'Paid', amountPaid: 500, consultationFee: 500 },
    { id: 'APP-103', patientId: 'P00125', patientName: 'John Smith', date: today, slot: 3, time: 'সকাল ১০:৪০', status: 'Verified', paymentStatus: 'Pending', consultationFee: 500, isAbroadPatient: true, representativeName: 'Jamal Khan', representativeRelation: 'Brother', representativeMobile: '01712345678' },
    { id: 'APP-104', patientId: 'P00123', patientName: 'আহমেদ আলী', date: today, slot: 4, time: 'সকাল ১১:০০', status: 'Pending', paymentStatus: 'Pending', consultationFee: 1000, additionalMembers: [{ id: 'M-01', name: 'Fatima Ali', age: 30, relation: 'Wife', status: 'Approved' }] },
    
    // Tomorrow's appointments
    { id: 'APP-201', patientId: 'P00124', patientName: 'ফারিয়া ইসলাম', date: tomorrow, slot: 1, time: 'সকাল ১০:০০', status: 'Confirmed', paymentStatus: 'Pending', consultationFee: 500 },
];

const MOCK_INVENTORY: InventoryItem[] = [
    { id: 'INV001', name: 'কালোজিরা তেল (১০০ মিলি)', stock: 50, status: 'In Stock', lowStockThreshold: 10 },
    { id: 'INV002', name: 'মধুময় বাদাম', stock: 8, status: 'Low Stock', lowStockThreshold: 15 },
    { id: 'INV003', name: 'রুকইয়ার পানি (১ লিটার)', stock: 0, status: 'Out of Stock', lowStockThreshold: 20 },
];

const MOCK_AUDIT_LOGS: AuditLogEntry[] = [
    { id: 'LOG001', timestamp: new Date(), user: 'Admin', action: 'User Login', details: 'Admin user logged in successfully.' },
    { id: 'LOG002', timestamp: new Date(Date.now() - 60000 * 5), user: 'Receptionist', action: 'Patient Check-in', details: 'Patient Faria Islam (P00124) checked in for appointment APP-102.' },
];

const MOCK_USERS: User[] = [
    { id: 'U01', name: 'Admin User', email: 'admin@shifa.center', role: UserRole.ADMIN, status: 'Active' },
    { id: 'U02', name: 'Receptionist User', email: 'reception@shifa.center', role: UserRole.RECEPTIONIST, status: 'Active' },
    { id: 'U03', name: 'Practitioner User', email: 'practitioner@shifa.center', role: UserRole.PRACTITIONER, status: 'Active' },
];

const MOCK_TASKS: Task[] = [
    { id: 'T01', text: 'জরুরী ঔষধ স্টক করা', isCompleted: false, role: UserRole.RECEPTIONIST, createdAt: new Date() },
    { id: 'T02', text: 'আজকের রিপোর্ট প্রিন্ট করা', isCompleted: true, role: UserRole.RECEPTIONIST, createdAt: new Date() },
];

const MOCK_ARTICLES: EducationalArticle[] = [
    { id: 'A01', title: 'রুকইয়াহ কী এবং কেন?', content: 'রুকইয়াহ হলো ইসলামি পদ্ধতিতে ঝাড়ফুঁক...', author: 'Admin', publishedDate: new Date(), tags: ['ruqyah', 'basics'] },
    { id: 'A02', title: 'বদ নজর থেকে বাঁচার উপায়', content: 'বদ নজর একটি বাস্তবতা। এর থেকে বাঁচতে...', author: 'Admin', publishedDate: new Date(), tags: ['evil eye', 'protection'] },
];

const MOCK_TOKEN_SETTINGS: TokenSettings = {
    headerColor: '#000000', serialColor: '#000000', fontFamily: 'sans-serif', baseFontSize: 14, serialFontSize: 48, serialFontWeight: 'bold', borderWidth: 2, borderStyle: 'dashed', borderColor: '#000000', borderRadius: 8, textAlign: 'center', logoUrl: 'https://i.imgur.com/22ZUe74.png', logoWidth: 60,
    layout: [
        { id: 'logo_1', type: 'logo', enabled: true },
        { id: 'header_1', type: 'header', enabled: true, text: 'কুরআনিক শিফা সেন্টার' },
        { id: 'serial_1', type: 'serialNumber', enabled: true },
        { id: 'divider_1', type: 'divider', enabled: true, style: 'dashed' },
        { id: 'patientName_1', type: 'patientName', enabled: true },
        { id: 'dateTime_1', type: 'dateTime', enabled: true },
        { id: 'qr_1', type: 'qrCodeAndFee', enabled: true },
        { id: 'footer_1', type: 'footer', enabled: true, text: 'আপনার সুস্থতা আমাদের কাম্য' },
    ],
    printerType: 'web', paperWidth: 80, marginTop: 5, marginBottom: 5, marginLeft: 5, marginRight: 5, printScale: 1,
};

const MOCK_BRANDING_SETTINGS: BrandingSettings = {
    softwareLogoUrl: 'https://i.imgur.com/22ZUe74.png',
    loginLogoUrl: 'https://i.imgur.com/22ZUe74.png',
    faviconUrl: 'https://i.imgur.com/22ZUe74.png',
    centerName: 'কুরআনিক শিফা সেন্টার',
    centerAddress: 'বাড়ি #৫, রোড #২, ধানমন্ডি, ঢাকা',
    centerContact: '01712345678',
};

const MOCK_ANNOUNCEMENT_SETTINGS: AnnouncementSettings = {
    pushNotificationRoles: [UserRole.ADMIN, UserRole.RECEPTIONIST],
    enableVoice: true, enablePublicDisplay: true,
    callPatientVoiceTemplate: 'সিরিয়াল নাম্বার {{serial_number}}, {{patient_name}} অনুগ্রহ করে চেম্বারে আসুন।',
    callNextVoiceUrl: '', prayerBreakVoiceUrl: '', generalBreakVoiceUrl: '',
};

const MOCK_AGREEMENT_SETTINGS = {
    termsAndConditions: '১. সকল চিকিৎসা ইসলামি শরিয়াহ মোতাবেক করা হয়...\n২. মহিলা রোগীদের সাথে মাহরাম থাকা আবশ্যক।',
};

export const MOCK_DATA = {
    patients: MOCK_PATIENTS,
    appointments: MOCK_APPOINTMENTS,
    inventory: MOCK_INVENTORY,
    auditLogs: MOCK_AUDIT_LOGS,
    users: MOCK_USERS,
    tasks: MOCK_TASKS,
    articles: MOCK_ARTICLES,
    practitioners: MOCK_PRACTITIONERS,
    tokenSettings: MOCK_TOKEN_SETTINGS,
    brandingSettings: MOCK_BRANDING_SETTINGS,
    agreementSettings: MOCK_AGREEMENT_SETTINGS,
    announcementSettings: MOCK_ANNOUNCEMENT_SETTINGS,
    practitionerInstructions: ['প্রতিদিন সকালে সূরা বাকারা শুনবেন।', 'নিয়মিত পাঁচ ওয়াক্ত নামাজ পড়বেন।', 'হারাম খাবার ও কাজ থেকে বিরত থাকবেন।'],
    chiefComplaintsList: ['ঘুমের সমস্যা', 'পারিবারিক অশান্তি', 'শারীরিক দুর্বলতা', 'ডিপ্রেশন'],
    diagnosesList: ['বদ নজর (Evil Eye)', 'যাদু (Sihr)', 'জিন দ্বারা আক্রান্ত (Jinn Possession)'],
    rolePermissions: {
      [UserRole.RECEPTIONIST]: { 'createAppointment': true, 'verifyPatient': true },
      [UserRole.ASSISTANT]: { 'usePatientCalling': true },
    },
};