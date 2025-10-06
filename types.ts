// FIX: Add missing Web Bluetooth API typings to satisfy the compiler.
// In a real project, this would be handled by adding "web-bluetooth"
// to the `compilerOptions.types` in tsconfig.json.
// FIX: Export interfaces to make them importable from other modules.
export interface BluetoothDevice extends EventTarget {
    readonly id: string;
    readonly name?: string | null;
    gatt?: BluetoothRemoteGATTServer | null;
    addEventListener(type: 'gattserverdisconnected', listener: (this: this, ev: Event) => any, useCapture?: boolean): void;
    removeEventListener(type: 'gattserverdisconnected', listener: (this: this, ev: Event) => any, useCapture?: boolean): void;
}

export interface BluetoothRemoteGATTServer {
    readonly device: BluetoothDevice;
    readonly connected: boolean;
    connect(): Promise<BluetoothRemoteGATTServer>;
    disconnect(): void;
    getPrimaryService(service: any): Promise<BluetoothRemoteGATTService>;
}

export interface BluetoothRemoteGATTService {
    getCharacteristic(characteristic: any): Promise<BluetoothRemoteGATTCharacteristic>;
}

export interface BluetoothRemoteGATTCharacteristic {
    writeValue(BufferSource): Promise<void>;
}

// FIX: Augment the global Navigator interface from within a module.
declare global {
    interface Navigator {
        bluetooth: {
            requestDevice(options?: any): Promise<BluetoothDevice>;
        };
    }
}


export enum UserRole {
  PATIENT = 'Patient',
  RECEPTIONIST = 'Receptionist',
  PRACTITIONER = 'Practitioner',
  ADMIN = 'Admin',
  ACCOUNTANT = 'Accountant',
  ASSISTANT = 'Assistant',
}

export enum View {
  // Common
  LOGIN,
  // Patient Views
  PATIENT_DASHBOARD,
  PATIENT_REGISTRATION,
  APPOINTMENT_BOOKING,
  EDUCATIONAL_CONTENT,
  FOLLOW_UP,
  PATIENT_EDIT,
  // Admin & Reception Views
  ADMIN_DASHBOARD,
  RECEPTION_DASHBOARD,
  APPOINTMENTS,
  PATIENT_MANAGEMENT,
  CHECKIN_VERIFICATION,
  PATIENT_DETAILS,
  SERIAL_MANAGEMENT,
  FINANCE,
  INVENTORY,
  REPORTS,
  SYSTEM_SETTINGS,
  USER_ROLE_MANAGEMENT,
  AUDIT_LOG,
  PATIENT_CALLING,
  // Practitioner Views
  DIAGNOSIS_FORM,
  PRESCRIPTION_GENERATOR,
  PRACTITIONER_DASHBOARD,
  PROFILE, // Viewing/editing one's own profile
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
}

export interface Practitioner {
  id: string;
  name: string;
  specialty: string;
  email: string;
  phone: string;
  profilePictureUrl: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  mobile: string;
  email?: string;
  address: string;
  emergencyContact: string;
  country: 'Bangladesh' | 'Abroad';
  hasPreviousRuqyah: boolean;
  previousExperience?: string;
  profilePictureUrl: string;
  missedAppointmentCount?: number;
  // Fields for abroad patients
  passportNumber?: string;
  representativeName?: string;
  representativeRelation?: string;
  representativeMobile?: string;
}

export interface AdditionalMember {
  id: string;
  name: string;
  age: number;
  relation: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface Medication {
    name: string;
    dosage: string;
    duration: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: Date;
  slot: number;
  time: string;
  status: 'Pending' | 'Confirmed' | 'Verified' | 'Checked-in' | 'In Progress' | 'Completed' | 'Cancelled';
  notes?: string;
  qrCodeData?: string;
  serialNumber?: number;
  paymentStatus?: 'Pending' | 'Paid' | 'Partial';
  additionalMembers?: AdditionalMember[];
  consultationFee?: number;
  treatmentFee?: number;
  amountPaid?: number;
  treatmentStatus?: 'Not Required' | 'Pending Decision' | 'Incomplete' | 'Completed';
  practitionerInstructions?: string[];
  isAbroadPatient?: boolean;
  representativeName?: string;
  representativeRelation?: string;
  representativeMobile?: string;
  practitionerId?: string;
  practitionerName?: string;
  medications?: Medication[];
  chiefComplaints?: string;
  selectedChiefComplaints?: string[];
  diagnosis?: string;
  // New fields for calling logic
  callCount?: 0 | 1 | 2;
  missedTurn?: boolean;
  cancellationReason?: 'No-show' | string;
  reasonForRebooking?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lowStockThreshold: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: Date;
  user: string;
  action: string;
  details: string;
}

export interface Task {
  id: string;
  text: string;
  isCompleted: boolean;
  role: UserRole.PRACTITIONER | UserRole.RECEPTIONIST;
  createdAt: Date;
}

export type TokenComponentType = 
    | 'logo' 
    | 'header' 
    | 'serialNumber' 
    | 'patientName' 
    | 'patientId' 
    | 'dateTime' 
    | 'qrCodeAndFee'
    | 'customText' 
    | 'divider'
    | 'footer'
    | 'softwareCredit';

export interface TokenComponent {
    id: string;
    type: TokenComponentType;
    enabled: boolean;
    text?: string;
    style?: 'solid' | 'dashed' | 'dotted';
    fontSize?: number;
    fontWeight?: 'normal' | 'bold';
}

export interface TokenSettings {
    // Styling
    headerColor: string;
    serialColor: string;
    fontFamily: string;
    baseFontSize: number;
    serialFontSize: number;
    serialFontWeight: string;
    borderWidth: number;
    borderStyle: string;
    borderColor: string;
    borderRadius: number;
    textAlign: 'left' | 'center' | 'right';
    
    // Content & Layout
    logoUrl: string;
    logoWidth: number;
    layout: TokenComponent[];

    // Printer
    printerType: 'web' | 'escpos';
    paperWidth: number; // in mm
    marginTop: number;
    marginBottom: number;
    marginLeft: number;
    marginRight: number;
    printScale: number;
    
    // Bluetooth specific settings
    bluetooth?: {
        maxCharsPerLine: number;
        characterSet: string;
    };
}

export interface BrandingSettings {
    softwareLogoUrl: string;
    loginLogoUrl: string;
    faviconUrl: string;
    centerName: string;
    centerAddress: string;
    centerContact: string;
}

export interface AnnouncementSettings {
  pushNotificationRoles: UserRole[];
  enableVoice: boolean;
  enablePublicDisplay: boolean;
  callPatientVoiceTemplate: string;
  callNextVoiceUrl: string;
  prayerBreakVoiceUrl: string;
  generalBreakVoiceUrl: string;
}

export interface EducationalArticle {
  id: string;
  title: string;
  content: string; // The full article content, can be markdown or plain text.
  author: string; // e.g., "Admin"
  publishedDate: Date;
  tags: string[];
}

export interface SmtpSettings {
    host: string;
    port: string;
    username: string;
    password?: string;
    encryption: 'None' | 'SSL' | 'TLS';
    fromName: string;
    fromEmail: string;
}

export interface SmsSettings {
    provider: 'custom'; // Could be extended later e.g., 'twilio' | 'vonage'
    apiUrl: string;
    apiKey: string;
    senderId: string;
}

// --- Role-Based Access Control ---
export type PermissionAction =
  | 'createAppointment' | 'cancelAppointment' | 'editAppointment'
  | 'verifyPatient' | 'editPatientProfile' | 'viewPatientHistory' | 'specialCheckIn'
  | 'acceptPayment'
  | 'accessReports' | 'manageUsers' | 'accessSystemSettings' | 'usePatientCalling';

export type RolePermissions = {
    [key in UserRole]?: { [key in PermissionAction]?: boolean }
};


// Anti-Phishing Armor Utilities

const SAFE_DOMAINS = ['shifa.center', 'google.com', 'pravatar.cc', 'imgur.com', 'qrserver.com'];
const URL_REGEX = /(https?:\/\/[^\s]+)/g;
const IP_REGEX = /^(https?:\/\/)?(\d{1,3}\.){3}\d{1,3}/;

/**
 * SECURITY NOTE: This utility is an anti-phishing measure for user experience, NOT a comprehensive XSS shield.
 * It helps identify potentially malicious links to warn users. In a production application, user-generated content 
 * must be handled carefully to prevent Cross-Site Scripting (XSS) attacks.
 */

/**
 * Checks if a given URL is potentially suspicious.
 * @param url The URL to check.
 * @returns true if the URL is suspicious, false otherwise.
 */
export function isSuspiciousUrl(url: string): boolean {
    try {
        const urlObject = new URL(url);
        const hostname = urlObject.hostname;

        // Rule 1: Disallow direct IP addresses in links.
        if (IP_REGEX.test(url)) {
            return true;
        }

        // Rule 2: Check against a list of known safe domains.
        const isSafe = SAFE_DOMAINS.some(safeDomain => hostname.endsWith(`.${safeDomain}`) || hostname === safeDomain);
        if (!isSafe) {
            return true; // If the domain is not in the safelist, flag it.
        }

    } catch (error) {
        // If the URL is malformed, it might be suspicious or just an error. We treat it as non-suspicious here.
        return false;
    }
    return false;
}

/**
 * Scans a block of text for suspicious URLs based on the `isSuspiciousUrl` function.
 * @param text The text to scan.
 * @returns An array of suspicious URLs found in the text.
 */
export function scanTextForSuspiciousUrls(text: string): string[] {
    if (!text) {
        return [];
    }
    const urls = text.match(URL_REGEX) || [];
    return urls.filter(isSuspiciousUrl);
}

// --- Custom Form Builder ---
export type FormFieldType = 
  | 'heading' 
  | 'text' 
  | 'email' 
  | 'number' 
  | 'textarea' 
  | 'phone' 
  | 'select' 
  | 'radio' 
  | 'checkbox';

export interface FormFieldOption {
    id: string;
    label: string;
}

export interface FormField {
    id: string;
    type: FormFieldType;
    label: string;
    required: boolean;
    placeholder?: string;
    options?: FormFieldOption[];
}