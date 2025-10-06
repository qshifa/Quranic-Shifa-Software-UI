import React, { useState, useEffect, useRef } from 'react';
import { IconAlertTriangle, IconUsers, IconUserPlus, IconShield, IconSettings, IconCalendar, IconCheckCircle, IconXCircle, IconTicket, IconFileText, IconMail, IconSpinner, IconMessageSquare, IconChevronDown, IconArrowUp, IconArrowDown, IconTrash, IconPlus, IconGripVertical, IconImage, IconVolume2, IconBookOpen, IconX, IconEdit, IconClipboardList, IconPrinter, IconDownload, IconBluetooth, IconBluetoothConnected, IconEye, IconEyeOff, IconBellRing, IconCamera } from '../components/Icons';
import { UserRole, User, TokenSettings, TokenComponent, TokenComponentType, BrandingSettings, AnnouncementSettings, EducationalArticle, SmtpSettings, SmsSettings } from '../types';
import ConfirmationModal from '../components/ConfirmationModal';
import UserEditModal from '../components/UserEditModal';
import { ToastType } from '../components/Toast';
import { useAppContext } from '../context/AppContext';
import { bluetoothService } from '../lib/bluetoothService';
import { EscPosEncoder } from '../lib/escposEncoder';


declare const html2canvas: any;
declare const jspdf: any;

const permissionsConfig = {
    appointments: {
        label: 'অ্যাপয়েন্টমেন্ট ম্যানেজমেন্ট',
        actions: {
            createAppointment: 'নতুন অ্যাপয়েন্টমেন্ট তৈরি',
            cancelAppointment: 'অ্যাপয়েন্টমেন্ট বাতিল',
            editAppointment: 'অ্যাপয়েন্টমেন্ট সম্পাদনা',
        }
    },
    patients: {
        label: 'রোগী ম্যানেজমেন্ট',
        actions: {
            verifyPatient: 'রোগী ভেরিফাই',
            editPatientProfile: 'রোগীর প্রোফাইল সম্পাদনা',
            viewPatientHistory: 'রোগীর ইতিহাস দেখা',
            specialCheckIn: 'বিশেষ অনুমোদন চেক-ইন',
        }
    },
    finance: {
        label: 'অর্থায়ন',
        actions: {
            acceptPayment: 'পেমেন্ট গ্রহণ',
        }
    },
    admin: {
        label: 'অ্যাডমিন ক্ষমতা',
        actions: {
            accessReports: 'রিপোর্টিং ও অ্যানালিটিক্স',
            manageUsers: 'ব্যবহারকারী পরিচালনা',
            accessSystemSettings: 'সিস্টেম সেটিংস অ্যাক্সেস',
            usePatientCalling: 'রোগী কল সিস্টেম ব্যবহার',
        }
    }
};

type PermissionAction = keyof typeof permissionsConfig.appointments.actions | keyof typeof permissionsConfig.patients.actions | keyof typeof permissionsConfig.finance.actions | keyof typeof permissionsConfig.admin.actions;

const rolesToManage = [UserRole.RECEPTIONIST, UserRole.ASSISTANT, UserRole.PRACTITIONER, UserRole.ACCOUNTANT, UserRole.ADMIN];
type Tab = 'branding' | 'appointments' | 'users' | 'features' | 'instructions' | 'token' | 'agreements' | 'email' | 'sms' | 'calling' | 'danger' | 'articles' | 'diagnosisData';

type RolePermissions = {
    [key in UserRole]?: { [key in PermissionAction]?: boolean }
};

interface SystemSettingsProps {
    tokenSettings: TokenSettings; onUpdateTokenSettings: (newSettings: TokenSettings) => void;
    brandingSettings: BrandingSettings; onUpdateBrandingSettings: (newSettings: BrandingSettings) => void;
    practitionerInstructions: string[]; onUpdateInstructions: (instructions: string[]) => void;
    chiefComplaintsList: string[]; onUpdateChiefComplaints: (complaints: string[]) => void;
    diagnosesList: string[]; onUpdateDiagnoses: (diagnoses: string[]) => void;
    agreementSettings: { termsAndConditions: string }; onUpdateAgreementSettings: (newSettings: { termsAndConditions: string; }) => void;
    users: User[];
    onAddUser: (newUser: Omit<User, 'id'>) => void;
    onUpdateUser: (updatedUser: User) => void;
    onDeleteUser: (userId: string) => void;
    onResetPassword: (userId: string) => void;
    announcementSettings: AnnouncementSettings;
    onUpdateAnnouncementSettings: (settings: AnnouncementSettings) => void;
    onGeneralAnnouncement: (type: 'prayer' | 'break') => void;
    articles: EducationalArticle[];
    onAddArticle: (newArticle: Omit<EducationalArticle, 'id'>) => void;
    showToast: (message: string, type: ToastType) => void;
    rolePermissions: RolePermissions; onUpdateRolePermissions: (permissions: RolePermissions) => void;
}

const TokenPreviewComponentRenderer: React.FC<{ component: TokenComponent; settings: TokenSettings; }> = ({ component, settings }) => {
    if (!component.enabled) return null;
    const headerStyle: React.CSSProperties = { color: '#000000' };
    const serialStyle: React.CSSProperties = { color: '#000000', fontSize: `${settings.serialFontSize}px`, fontWeight: settings.serialFontWeight as React.CSSProperties['fontWeight'] };
    const textStyle: React.CSSProperties = { fontSize: component.fontSize ? `${component.fontSize}px` : undefined, fontWeight: (component.fontWeight as React.CSSProperties['fontWeight']) || undefined };

    switch (component.type) {
        case 'logo': return settings.logoUrl ? <img src={settings.logoUrl} alt="Logo" style={{ width: `${settings.logoWidth}px`, height: 'auto' }} className={`mb-2 object-contain ${settings.textAlign === 'center' ? 'mx-auto' : ''}`} crossOrigin="anonymous"/> : null;
        case 'header': return <h2 className="text-lg font-bold" style={{...headerStyle, ...textStyle}}>{component.text}</h2>;
        case 'serialNumber': return (<div className="my-2"><p className="text-center text-sm">রোগীর সিরিয়াল টোকেন</p><p className="text-center my-2 leading-none" style={serialStyle}>০১</p></div>);
        case 'patientName': return <p style={textStyle}><strong>রোগী:</strong> <span className="font-extrabold">নমুনা রোগী</span></p>;
        case 'patientId': return <p style={textStyle}><strong>ID:</strong> P00123</p>;
        case 'dateTime': return (<div style={textStyle}><p><strong>তারিখ:</strong> {new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p><p><strong>সময়:</strong> সকাল ১০:৩০</p></div>);
        case 'qrCodeAndFee': return (<div className="mt-4"><div className="flex justify-between items-center"><div className="text-sm space-y-1"><p>অ্যাপয়েন্টমেন্ট ফি:</p><p className="text-2xl font-bold">৳৫০০</p></div><div className="text-center"><div className="text-xs">QR Code</div><div className="w-16 h-16 bg-slate-200 inline-block"></div></div></div></div>);
        case 'customText': return <p className="my-2" style={textStyle}>{component.text}</p>;
        case 'divider': return <div className="my-2 w-full border-t" style={{ borderTopStyle: component.style || 'dashed', borderTopColor: 'black' }} />;
        case 'softwareCredit': return <p className="text-center text-xs mt-2 opacity-75" style={textStyle}>{component.text}</p>;
        case 'footer': return <p className="text-center text-xs mt-4" style={textStyle}>{component.text}</p>;
        default: return null;
    }
};

const Tabs: React.FC<{ tabs: {id: string; label: string}[], activeTab: string, onTabClick: (id: string) => void }> = ({ tabs, activeTab, onTabClick }) => (
    <div className="border-b border-slate-200 dark:border-slate-700">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => onTabClick(tab.id)}
                    className={`${
                        activeTab === tab.id
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:border-slate-600'
                    } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm`}
                >
                    {tab.label}
                </button>
            ))}
        </nav>
    </div>
);

const componentOptions: { type: TokenComponentType; name: string }[] = [ { type: 'logo', name: 'লোগো' }, { type: 'header', name: 'হেডার' }, { type: 'serialNumber', name: 'সিরিয়াল নম্বর' }, { type: 'patientName', name: 'রোগীর নাম' }, { type: 'patientId', name: 'রোগীর আইডি' }, { type: 'dateTime', name: 'তারিখ ও সময়' }, { type: 'qrCodeAndFee', name: 'QR কোড ও ফি' }, { type: 'customText', name: 'কাস্টম টেক্সট' }, { type: 'divider', name: 'ডিভাইডার' }, { type: 'footer', name: 'ফুটার' }, { type: 'softwareCredit', name: 'সফটওয়্যার ক্রেডিট' }];
const AddComponentDropdown: React.FC<{ onAdd: (type: TokenComponentType) => void }> = ({ onAdd }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="relative mt-4">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-400 hover:border-primary-500 hover:text-primary-600">
                <IconPlus className="w-5 h-5"/> কম্পোনেন্ট যোগ করুন
            </button>
            {isOpen && (
                <div onMouseLeave={() => setIsOpen(false)} className="absolute z-10 mt-1 w-full bg-white dark:bg-slate-800 rounded-md shadow-lg border dark:border-slate-700">
                    <ul className="py-1">{componentOptions.map(opt => (<li key={opt.type}><button onClick={() => { onAdd(opt.type); setIsOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">{opt.name}</button></li>))}</ul>
                </div>
            )}
        </div>
    );
};

const getComponentName = (type: TokenComponentType) => {
    const names: Record<TokenComponentType, string> = { logo: 'লোগো', header: 'হেডার', serialNumber: 'সিরিয়াল নম্বর', patientName: 'রোগীর নাম', patientId: 'রোগীর আইডি', dateTime: 'তারিখ ও সময়', qrCodeAndFee: 'QR কোড ও ফি', customText: 'কাস্টম টেক্সট', divider: 'ডিভাইডার', footer: 'ফুটার', softwareCredit: 'সফটওয়্যার ক্রেডিট' };
    return names[type] || type;
};

const FontControls: React.FC<{ fontSize?: number; fontWeight?: 'normal' | 'bold'; onUpdate: (updates: { fontSize?: number; fontWeight?: 'normal' | 'bold' }) => void; }> = ({ fontSize = 16, fontWeight = 'normal', onUpdate }) => (
    <div className="mt-2 space-y-2">
        <div>
            <label className="text-xs text-slate-500">ফন্ট সাইজ: {fontSize}px</label>
            <input type="range" min="8" max="48" step="1" value={fontSize} onChange={e => onUpdate({ fontSize: parseInt(e.target.value) })} className="w-full" />
        </div>
        <div>
            <label className="text-xs text-slate-500">ফন্ট ওয়েট</label>
            <select value={fontWeight} onChange={e => onUpdate({ fontWeight: e.target.value as 'normal' | 'bold' })} className="w-full input-class text-sm">
                <option value="normal">সাধারণ</option>
                <option value="bold">বোল্ড</option>
            </select>
        </div>
    </div>
);

const renderComponentOptions = (component: TokenComponent, index: number, onUpdate: (index: number, updated: Partial<TokenComponent>) => void) => {
    const hasText = ['header', 'customText', 'footer', 'softwareCredit'].includes(component.type);
    const isDivider = component.type === 'divider';
    const hasFontControls = ['header', 'patientName', 'patientId', 'dateTime', 'customText', 'footer', 'softwareCredit'].includes(component.type);

    if (!hasText && !isDivider && !hasFontControls) return null;

    return (
        <div className="mt-2 pl-2 border-l-2 dark:border-slate-600 space-y-2">
            {hasText && (<input type="text" value={component.text || ''} onChange={e => onUpdate(index, { text: e.target.value })} className="w-full input-class text-sm" placeholder="টেক্সট লিখুন..." />)}
            {isDivider && (<select value={component.style || 'dashed'} onChange={e => onUpdate(index, { style: e.target.value as any })} className="w-full input-class text-sm"><option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option></select>)}
            {hasFontControls && (<FontControls fontSize={component.fontSize} fontWeight={component.fontWeight} onUpdate={(updates) => onUpdate(index, updates)} />)}
        </div>
    );
};

const CollapsibleSection: React.FC<{ sectionKey: string; title: React.ReactNode; children: React.ReactNode; isOpen: boolean; onToggle: (key: string) => void; }> = ({ sectionKey, title, children, isOpen, onToggle }) => {
    return (<div className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden"><button onClick={() => onToggle(sectionKey)} className="w-full flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-expanded={isOpen}><h4 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center">{title}</h4><IconChevronDown className={`w-5 h-5 text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} /></button>{isOpen && (<div className="p-4 space-y-4">{children}</div>)}</div>);
};

const TabButton: React.FC<{ tabId: Tab; title: string; icon: React.FC<{className?:string}>; isActive: boolean; onClick: (tabId: Tab) => void; }> = ({ tabId, title, icon: Icon, isActive, onClick }) => (
    <button onClick={() => onClick(tabId)} className={`flex items-center px-4 py-3 font-semibold text-sm rounded-lg transition-colors duration-200 w-full text-left ${isActive ? 'bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
        <Icon className="w-5 h-5 mr-3" />
        <span>{title}</span>
    </button>
);

const LogoUpload: React.FC<{ label: string; currentLogoUrl: string; onFileChange: (file: File) => void; }> = ({ label, currentLogoUrl, onFileChange }) => {
    const { t } = useAppContext();
    const [isDragging, setIsDragging] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const processFile = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            onFileChange(file);
            setUploadSuccess(true);
            setTimeout(() => setUploadSuccess(false), 3000);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => e.target.files && processFile(e.target.files[0]);
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) processFile(file);
    };

    return (
        <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{label}</label>
            <div
                className={`w-full p-4 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors duration-200 ease-in-out flex flex-col items-center justify-center ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-300 dark:border-slate-700 hover:border-primary-400'}`}
                onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()}
            >
                <div className="relative group">
                    {currentLogoUrl ? (
                        <img src={currentLogoUrl} alt="Logo Preview" className="h-20 w-auto max-w-[150px] object-contain rounded-md bg-slate-100 dark:bg-slate-700 p-1" crossOrigin="anonymous"/>
                    ) : (
                        <div className="h-20 w-32 flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-md text-slate-400">
                            <IconImage className="w-10 h-10" />
                        </div>
                    )}
                     <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center rounded-md transition-opacity duration-200">
                        <IconCamera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    </div>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                {uploadSuccess ? (
                     <div className="mt-2 flex items-center text-green-600 dark:text-green-400">
                        <IconCheckCircle className="w-5 h-5 mr-2"/>
                        <p className="text-sm font-semibold">{t.photoUploadSuccess}</p>
                    </div>
                ) : (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t.clickOrDragToUpload}</p>
                )}
            </div>
        </div>
    );
};


const AudioUpload: React.FC<{ label: string; audioUrl: string; onFileChange: (file: File | null) => void; }> = ({ label, audioUrl, onFileChange }) => (
    <div>
        <label className="label-class">{label}</label>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mt-2">
            <input 
                type="file" 
                accept=".mp3,.wav" 
                onChange={(e) => onFileChange(e.target.files ? e.target.files[0] : null)} 
                className="file-input-class"
            />
            {audioUrl && (
                <div className="flex items-center gap-2 flex-shrink-0">
                    <audio controls src={audioUrl} className="h-10 w-64"></audio>
                    <button type="button" onClick={() => onFileChange(null)} className="p-2 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-full" title="ফাইল সরান">
                        <IconX className="w-5 h-5" />
                    </button>
                </div>
            )}
        </div>
    </div>
);


const SystemSettings: React.FC<SystemSettingsProps> = (props) => { 
    const { 
        tokenSettings, onUpdateTokenSettings,
        brandingSettings, onUpdateBrandingSettings,
        practitionerInstructions, onUpdateInstructions, 
        chiefComplaintsList, onUpdateChiefComplaints,
        diagnosesList, onUpdateDiagnoses,
        agreementSettings, onUpdateAgreementSettings,
        users, onAddUser, onUpdateUser, onDeleteUser, onResetPassword,
        announcementSettings, onUpdateAnnouncementSettings, onGeneralAnnouncement,
        articles, onAddArticle,
        showToast,
        rolePermissions: initialPermissions, onUpdateRolePermissions,
    } = props;
    
    const { state, setBluetoothDevice, setIsConnectingToPrinter, t } = useAppContext();
    const { bluetoothDevice, isConnectingToPrinter } = state;

    const [activeTab, setActiveTab] = useState<Tab>('branding');
    const [tokenTab, setTokenTab] = useState<'design' | 'layout'>('design');
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [openSections, setOpenSections] = useState<string[]>(['centerInfo', 'logos', 'printer', 'appearance', 'serial', 'border']);
    const [rolePermissions, setRolePermissions] = useState(initialPermissions);
    const [localTokenSettings, setLocalTokenSettings] = useState(tokenSettings);
    const [localBrandingSettings, setLocalBrandingSettings] = useState(brandingSettings);
    const [isCustomPaperWidth, setIsCustomPaperWidth] = useState(false);
    const [localAgreementSettings, setLocalAgreementSettings] = useState(agreementSettings);
    const [newInstruction, setNewInstruction] = useState('');
    const [newComplaint, setNewComplaint] = useState('');
    const [newDiagnosis, setNewDiagnosis] = useState('');
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState<{ title: string; message: React.ReactNode; onConfirm: () => void; confirmText: string; variant?: 'danger' | 'warning';} | null>(null);
    const [smtpSettings, setSmtpSettings] = useState<SmtpSettings>({ host: 'smtp.example.com', port: '587', username: 'user@example.com', password: '', encryption: 'TLS', fromName: 'Quranic Shifa Center', fromEmail: 'noreply@shifa.center' });
    const [testEmail, setTestEmail] = useState('');
    const [isSendingTest, setIsSendingTest] = useState(false);
    const [smsSettings, setSmsSettings] = useState<SmsSettings>({ provider: 'custom', apiUrl: 'https://api.sms-provider.com/v1/send?to={{number}}&message={{message}}', apiKey: '', senderId: 'ShifaCenter' });
    const [smsTemplates, setSmsTemplates] = useState({ confirmation: 'আসসালামু আলাইকুম {{patient_name}}, আপনার অ্যাপয়েন্টমেন্ট {{appointment_date}} তারিখে {{appointment_time}} সময়ে নিশ্চিত করা হয়েছে। আপনার সিরিয়াল নম্বর: {{serial_number}}। -শিফা সেন্টার', reminder: 'আসসালামু আলাইকুম {{patient_name}}, আগামীকাল {{appointment_time}} সময়ে আপনার অ্যাপয়েন্টমেন্ট রয়েছে। -শিফা সেন্টার' });
    const [testSms, setTestSms] = useState({ number: '', message: 'This is a test message from Quranic Shifa Center.'});
    const [isSendingTestSms, setIsSendingTestSms] = useState(false);
    const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
    const [dropTargetId, setDropTargetId] = useState<string | null>(null);
    const [localAnnouncementSettings, setLocalAnnouncementSettings] = useState(announcementSettings);
    const [appointmentScheduleSettings, setAppointmentScheduleSettings] = useState({
        startTime: '10:00',
        endTime: '18:00',
        slotDuration: '20',
        dailyLimit: '20'
    });
    const [newArticleData, setNewArticleData] = useState({ title: '', content: '' });
    const [isGeneratingArticle, setIsGeneratingArticle] = useState(false);

    const [isProcessing, setIsProcessing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const tokenPreviewRef = useRef<HTMLDivElement>(null);
    
    const [visibility, setVisibility] = useState({ smtpPass: false, smsApi: false });
    const [isBluetoothSupported, setIsBluetoothSupported] = useState(false);

    useEffect(() => { setIsCustomPaperWidth(![80, 58, 210].includes(localTokenSettings.paperWidth)); }, [localTokenSettings.paperWidth]);
    useEffect(() => { setLocalTokenSettings(tokenSettings); }, [tokenSettings]);
    useEffect(() => { setLocalBrandingSettings(brandingSettings); }, [brandingSettings]);
    useEffect(() => { setLocalAnnouncementSettings(announcementSettings); }, [announcementSettings]);
    useEffect(() => { setRolePermissions(initialPermissions); }, [initialPermissions]);
    useEffect(() => {
        if (typeof navigator !== 'undefined' && navigator.bluetooth) {
            setIsBluetoothSupported(true);
        }
    }, []);
    
    const toggleSection = (section: string) => { setOpenSections(prev => prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]); };
    const weekdays = ['শনিবার', 'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার'];
    const openConfirmationModal = (title: string, message: React.ReactNode, onConfirm: () => void, confirmText: string, variant: 'danger' | 'warning' = 'danger') => { setModalContent({ title, message, onConfirm, confirmText, variant }); setIsConfirmationModalOpen(true); };
    const handleOpenAddUser = () => { setEditingUser(null); setIsUserModalOpen(true); };
    const handleOpenEditUser = (user: User) => { setEditingUser(user); setIsUserModalOpen(true); };
    
    const handleDeleteUserWithConfirmation = (user: User) => {
        openConfirmationModal(
            t.deleteUserTitle,
            t.deleteUserDesc(user.name),
            () => {
                onDeleteUser(user.id);
                showToast(t.userDeletedSuccess, 'success');
            },
            t.deleteUserBtn
        );
    };

    const handleResetPasswordWithConfirmation = (userId: string) => {
        const user = users.find(u => u.id === userId);
        if (!user) {
            showToast(t.userNotFound, "error");
            return;
        }
        openConfirmationModal(
            t.resetPasswordTitle,
            t.resetPasswordDesc(user.name),
            () => {
                onResetPassword(user.id);
                showToast(t.resetPasswordSuccess, 'success');
            },
            t.resetPasswordBtn,
            'warning'
        );
    };

    const handleSaveUser = async (user: User | (Omit<User, 'id'> & { password?: string })) => {
        if ('id' in user) {
            await onUpdateUser(user);
            showToast(t.userUpdatedSuccess, 'success');
        } else {
            await onAddUser(user);
            showToast(t.userCreatedSuccess, 'success');
        }
    };

    const handleCancelDay = () => openConfirmationModal('দিন বাতিল নিশ্চিত করুন', 'আপনি কি নিশ্চিত যে এই নির্দিষ্ট দিনের সমস্ত অ্যাপয়েন্টমেন্ট বাতিল করতে চান? এই পদক্ষেপটি ফেরানো যাবে না।', () => showToast('নির্দিষ্ট দিনের অ্যাপয়েন্টমেন্টগুলি বাতিল করা হয়েছে।', 'success'), 'হ্যাঁ, বাতিল করুন');
    const handleCancelMonth = () => openConfirmationModal('মাস বাতিল নিশ্চিত করুন', 'আপনি কি নিশ্চিত যে এই নির্দিষ্ট মাসের সমস্ত অ্যাপয়েন্টমেন্ট বাতিল করতে চান? এই পদক্ষেপটি ফেরানো যাবে না।', () => showToast('নির্দিষ্ট মাসের অ্যাপয়েন্টমেন্টগুলি বাতিল করা হয়েছে।', 'success'), 'হ্যাঁ, বাতিল করুন');
    const handlePermissionChange = (role: UserRole, action: PermissionAction) => { if (role === UserRole.ADMIN) return; setRolePermissions(prev => ({...prev, [role]: {...prev[role as keyof RolePermissions], [action]: !prev[role as keyof RolePermissions]?.[action] }})); };
    const handleSavePermissions = () => { onUpdateRolePermissions(rolePermissions); showToast("অনুমতি সফলভাবে সংরক্ষণ করা হয়েছে!", 'success'); };
    const handleLocalTokenSettingsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { const { name, value, type } = e.target; const numericFields = ['baseFontSize', 'paperWidth', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'printScale', 'serialFontSize', 'borderWidth', 'borderRadius', 'logoWidth']; setLocalTokenSettings(prev => ({...prev, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : numericFields.includes(name) ? parseFloat(value) : value })); };
    const handlePaperSizePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => { const value = e.target.value; if (value === 'custom') { setIsCustomPaperWidth(true); } else { setIsCustomPaperWidth(false); setLocalTokenSettings(prev => ({ ...prev, paperWidth: parseInt(value) })); } };
    
    const handleBrandingSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setLocalBrandingSettings(prev => ({ ...prev, [name]: value }));
    };
    
    const handleBrandingSettingsSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            onUpdateBrandingSettings(localBrandingSettings);
            onUpdateTokenSettings(localTokenSettings);
            showToast("ব্র্যান্ডিং ও সাধারণ সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে!", 'success');
            setIsSaving(false);
        }, 1500);
    };
    
    const handleFileChange = (file: File | null, setter: React.Dispatch<React.SetStateAction<any>>, field: string) => {
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setter((prev: any) => ({ ...prev, [field]: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleBrandingFileChange = (file: File, logoType: keyof BrandingSettings) => handleFileChange(file, setLocalBrandingSettings, logoType);
    const handleTokenLogoChange = (file: File) => handleFileChange(file, setLocalTokenSettings, 'logoUrl');

    const handleTokenSettingsSave = () => { onUpdateTokenSettings(localTokenSettings); showToast("টোকেন ডিজাইন সফলভাবে সংরক্ষণ করা হয়েছে!", 'success'); };
    const handleAgreementSettingsSave = () => { onUpdateAgreementSettings(localAgreementSettings); showToast("শর্তাবলী সফলভাবে সংরক্ষণ করা হয়েছে!", 'success'); };
    const handleAddInstruction = () => { if (newInstruction.trim() && !practitionerInstructions.includes(newInstruction.trim())) { onUpdateInstructions([...practitionerInstructions, newInstruction.trim()]); setNewInstruction(''); showToast("নির্দেশনাটি সফলভাবে যোগ করা হয়েছে।", "success"); } };
    const handleRemoveInstruction = (instructionToRemove: string) => openConfirmationModal('নির্দেশনা মুছুন', `আপনি কি নিশ্চিত যে আপনি '${instructionToRemove}' নির্দেশনাটি মুছে ফেলতে চান?`, () => { onUpdateInstructions(practitionerInstructions.filter(inst => inst !== instructionToRemove)); showToast("নির্দেশনাটি সফলভাবে মুছে ফেলা হয়েছে।", 'success'); }, 'হ্যাঁ, মুছুন', 'warning');
    const handleAddComplaint = () => { if (newComplaint.trim() && !chiefComplaintsList.includes(newComplaint.trim())) { onUpdateChiefComplaints([...chiefComplaintsList, newComplaint.trim()]); setNewComplaint(''); showToast("Chief complaint added successfully.", "success"); } };
    const handleRemoveComplaint = (complaintToRemove: string) => { openConfirmationModal('Remove Complaint', `Are you sure you want to remove '${complaintToRemove}'?`, () => { onUpdateChiefComplaints(chiefComplaintsList.filter(c => c !== complaintToRemove)); showToast("Chief complaint removed successfully.", 'success'); }, 'Yes, Remove', 'warning'); };
    const handleAddDiagnosis = () => { if (newDiagnosis.trim() && !diagnosesList.includes(newDiagnosis.trim())) { onUpdateDiagnoses([...diagnosesList, newDiagnosis.trim()]); setNewDiagnosis(''); showToast("Diagnosis added successfully.", "success"); } };
    const handleRemoveDiagnosis = (diagnosisToRemove: string) => { openConfirmationModal('Remove Diagnosis', `Are you sure you want to remove '${diagnosisToRemove}'?`, () => { onUpdateDiagnoses(diagnosesList.filter(d => d !== diagnosisToRemove)); showToast("Diagnosis removed successfully.", 'success'); }, 'Yes, Remove', 'warning'); };
    const handleSmtpChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setSmtpSettings(prev => ({...prev, [e.target.name]: e.target.value}));
    const handleSmsChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setSmsSettings(prev => ({...prev, [e.target.name]: e.target.value}));
    const handleSmsTemplateChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => setSmsTemplates(prev => ({...prev, [e.target.name]: e.target.value}));
    const handleSaveSmtpSettings = (e: React.FormEvent) => { e.preventDefault(); console.log("Saving SMTP settings:", smtpSettings); showToast("SMTP সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে!", 'success'); };
    const handleSaveSmsSettings = (e: React.FormEvent) => { e.preventDefault(); console.log("Saving SMS settings:", smsSettings, smsTemplates); showToast("SMS গেটওয়ে সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে!", 'success'); };
    const handleSendTestEmail = () => { if (!testEmail) return showToast("অনুগ্রহ করে একটি পরীক্ষার ইমেল ঠিকানা লিখুন।", 'error'); setIsSendingTest(true); console.log(`Simulating test email to ${testEmail}`, smtpSettings); setTimeout(() => { setIsSendingTest(false); showToast(`টেস্ট ইমেল ${testEmail} এ পাঠানো হয়েছে।`, 'success'); }, 2000); };
    const handleSendTestSms = () => { if (!testSms.number) return showToast("অনুগ্রহ করে একটি পরীক্ষার মোবাইল নম্বর লিখুন।", 'error'); setIsSendingTestSms(true); console.log(`Simulating test SMS to ${testSms.number}`, smsSettings); setTimeout(() => { setIsSendingTestSms(false); showToast(`টেস্ট SMS ${testSms.number} এ পাঠানো হয়েছে।`, 'success'); }, 2000); };
    const handleLayoutUpdate = (index: number, updatedComponent: Partial<TokenComponent>) => { setLocalTokenSettings(prev => { const newLayout = [...prev.layout]; newLayout[index] = { ...newLayout[index], ...updatedComponent }; return { ...prev, layout: newLayout }; }); };
    const handleMoveComponent = (index: number, direction: 'up' | 'down') => { const newIndex = direction === 'up' ? index - 1 : index + 1; if (newIndex < 0 || newIndex >= localTokenSettings.layout.length) return; setLocalTokenSettings(prev => { const newLayout = [...prev.layout]; [newLayout[index], newLayout[newIndex]] = [newLayout[newIndex], newLayout[index]]; return { ...prev, layout: newLayout }; }); };
    const handleRemoveComponent = (id: string) => setLocalTokenSettings(prev => ({ ...prev, layout: prev.layout.filter(c => c.id !== id) }));
    const handleAddComponent = (type: TokenComponentType) => { const newComponent: TokenComponent = { id: `${type}_${Date.now()}`, type, enabled: true, text: type === 'customText' ? 'আপনার কাস্টম টেক্সট...' : '', style: type === 'divider' ? 'dashed' : undefined }; setLocalTokenSettings(prev => ({ ...prev, layout: [...prev.layout, newComponent] })); };
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, component: TokenComponent) => { setDraggedItemId(component.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', component.id); };
    const handleDragEnter = (targetId: string) => { if (draggedItemId && draggedItemId !== targetId) setDropTargetId(targetId); };
    const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetComponent: TokenComponent) => { e.preventDefault(); if (!draggedItemId || draggedItemId === targetComponent.id) return; const newLayout = [...localTokenSettings.layout]; const draggedIndex = newLayout.findIndex(c => c.id === draggedItemId); const targetIndex = newLayout.findIndex(c => c.id === targetComponent.id); if (draggedIndex === -1 || targetIndex === -1) return; const [draggedItem] = newLayout.splice(draggedIndex, 1); newLayout.splice(targetIndex, 0, draggedItem); setLocalTokenSettings(prev => ({ ...prev, layout: newLayout })); setDraggedItemId(null); setDropTargetId(null); };
    const handleDragEnd = () => { setDraggedItemId(null); setDropTargetId(null); };
    const handleAnnouncementChange = (field: keyof AnnouncementSettings, value: string | boolean) => { setLocalAnnouncementSettings(prev => ({ ...prev, [field]: value })); };
    const handlePushRoleChange = (role: UserRole, checked: boolean) => {
        setLocalAnnouncementSettings(prev => {
            const currentRoles = prev.pushNotificationRoles || [];
            const updatedRoles = checked
                ? [...currentRoles, role]
                : currentRoles.filter(r => r !== role);
            return { ...prev, pushNotificationRoles: updatedRoles };
        });
    };
    const handleAudioFileChange = (field: keyof AnnouncementSettings, file: File | null) => { if (file) { if (['audio/mpeg', 'audio/wav', 'audio/mp3'].includes(file.type)) { const reader = new FileReader(); reader.onloadend = () => { handleAnnouncementChange(field, reader.result as string); }; reader.readAsDataURL(file); } else { showToast("অনুগ্রহ করে একটি বৈধ MP3 বা WAV ফাইল আপলোড করুন।", "error"); } } else { handleAnnouncementChange(field, ''); } };
    const handleAnnouncementSettingsSave = () => { onUpdateAnnouncementSettings(localAnnouncementSettings); showToast("ঘোষণার সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে!", 'success'); };
    const handleScheduleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => { setAppointmentScheduleSettings(prev => ({...prev, [e.target.name]: e.target.value})); };
    const handleScheduleSave = () => { console.log("Saving schedule settings:", appointmentScheduleSettings); showToast("অ্যাপয়েন্টমেন্ট সময়সূচী সফলভাবে সংরক্ষণ করা হয়েছে!", 'success'); };
    const handleArticleSubmit = () => { if (newArticleData.title.trim() && newArticleData.content.trim()) { onAddArticle({ title: newArticleData.title.trim(), content: newArticleData.content.trim(), author: 'Admin', publishedDate: new Date(), tags: [] }); setNewArticleData({ title: '', content: '' }); } else { showToast("অনুগ্রহ করে আর্টিকেলের শিরোনাম এবং বিবরণ লিখুন।", "error"); } };
    const handleGenerateWithAI = () => { if (!newArticleData.title.trim()) { showToast("অনুগ্রহ করে প্রথমে একটি শিরোনাম লিখুন।", "error"); return; } setIsGeneratingArticle(true); const mockGeneratedContent = `এটি '${newArticleData.title}' বিষয়ের উপর AI দ্বারা তৈরি একটি ডেমো কন্টেন্ট। একটি বাস্তব অ্যাপ্লিকেেশনে, এখানে Gemini API থেকে প্রাপ্ত বিস্তারিত তথ্য থাকবে।\n\nইসলামিক দৃষ্টিকোণ থেকে, ${newArticleData.title} খুবই গুরুত্বপূর্ণ। এর উপকারিতা এবং ব্যবহার সম্পর্কে আরও জানতে বিশেষজ্ঞের পরামর্শ নিন।`; setTimeout(() => { setNewArticleData(prev => ({ ...prev, content: mockGeneratedContent })); setIsGeneratingArticle(false); }, 2000); };

    const handleConnectPrinter = async () => {
        setIsConnectingToPrinter(true);
        try {
            const device = await bluetoothService.connect();
            setBluetoothDevice(device);
            showToast(`প্রিন্টার '${device.name}' সংযুক্ত হয়েছে।`, 'success');
        } catch (error: any) {
            showToast(error.message || 'প্রিন্টার সংযোগ করতে ব্যর্থ হয়েছে।', 'error');
            setBluetoothDevice(null);
        } finally {
            setIsConnectingToPrinter(false);
        }
    };
    const handleDisconnectPrinter = () => { bluetoothService.disconnect(); setBluetoothDevice(null); showToast('প্রিন্টার সংযোগ বিচ্ছিন্ন হয়েছে।', 'success'); };
    const handlePrintTest = async () => {
        if (!bluetoothDevice) { showToast('কোনো প্রিন্টার সংযুক্ত নেই।', 'error'); return; }
        setIsProcessing(true);
        try {
            const encoder = new EscPosEncoder();
            const commands = encoder.initialize().text('Bluetooth Printer Test').text('-------------------').text('Test successful!').feed(3).cut().getBuffer();
            await bluetoothService.print(commands);
            showToast('টেস্ট পৃষ্ঠা প্রিন্ট হয়েছে।', 'success');
        } catch (err: any) { showToast(err.message || 'টেস্ট প্রিন্ট ব্যর্থ হয়েছে।', 'error'); } finally { setIsProcessing(false); }
    };
    
    const handlePrintPreview = async () => {
        if (localTokenSettings.printerType === 'escpos') {
            if (!bluetoothDevice) { showToast('কোনো প্রিন্টার সংযুক্ত নেই।', 'error'); return; }
            if (!tokenPreviewRef.current) { showToast('টোকেন প্রিভিউ রেন্ডার করা যায়নি।', 'error'); return; }
            setIsProcessing(true);
            try {
                const canvas = await html2canvas(tokenPreviewRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
                const encoder = new EscPosEncoder();
                const commands = encoder.initialize().image(canvas, { align: 'center', highDensity: true }).feed(3).cut().getBuffer();
                await bluetoothService.print(commands);
                showToast('প্রিভিউ সফলভাবে প্রিন্ট হয়েছে!', 'success');
            } catch (err: any) { showToast(err.message || 'প্রিন্ট করতে ব্যর্থ হয়েছে।', 'error'); } finally { setIsProcessing(false); }
        } else {
            window.print();
        }
    };
    
    const handleDownloadPdf = async () => {
        if (!tokenPreviewRef.current || typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') { showToast('PDF তৈরির জন্য প্রয়োজনীয় লাইব্রেরি লোড হয়নি।', 'error'); return; }
        setIsProcessing(true);
        try {
            const canvas = await html2canvas(tokenPreviewRef.current, { scale: 3, useCORS: true, backgroundColor: '#ffffff' });
            const imgData = canvas.toDataURL('image/png');
            const pdfWidth = localTokenSettings.paperWidth;
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            const { jsPDF } = jspdf;
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [pdfWidth, pdfHeight] });
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Token-Preview.pdf`);
        } catch (error) { console.error("Error generating PDF:", error); showToast("দুঃখিত, PDF তৈরি করতে একটি সমস্যা হয়েছে।", 'error'); } finally { setIsProcessing(false); }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'branding':
                return (
                     <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                             <CollapsibleSection sectionKey="centerInfo" title="সেন্টারের তথ্য" isOpen={openSections.includes('centerInfo')} onToggle={toggleSection}>
                                <div className="p-6 space-y-4">
                                    <div>
                                        <label htmlFor="centerName" className="label-class">সেন্টারের নাম</label>
                                        <input type="text" id="centerName" name="centerName" value={localBrandingSettings.centerName} onChange={handleBrandingSettingsChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="centerAddress" className="label-class">ঠিকানা</label>
                                        <input type="text" id="centerAddress" name="centerAddress" value={localBrandingSettings.centerAddress} onChange={handleBrandingSettingsChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="centerContact" className="label-class">যোগাযোগের নম্বর</label>
                                        <input type="text" id="centerContact" name="centerContact" value={localBrandingSettings.centerContact} onChange={handleBrandingSettingsChange} className="input-class" />
                                    </div>
                                </div>
                             </CollapsibleSection>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                             <CollapsibleSection sectionKey="logos" title="ব্র্যান্ডিং ও লোগো" isOpen={openSections.includes('logos')} onToggle={toggleSection}>
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <LogoUpload label="সফটওয়্যার লোগো" currentLogoUrl={localBrandingSettings.softwareLogoUrl} onFileChange={(file) => handleBrandingFileChange(file, 'softwareLogoUrl')} />
                                    <LogoUpload label="লগইন পেইজ লোগো" currentLogoUrl={localBrandingSettings.loginLogoUrl} onFileChange={(file) => handleBrandingFileChange(file, 'loginLogoUrl')} />
                                    <LogoUpload label="ফেভিকন (.ico, .svg)" currentLogoUrl={localBrandingSettings.faviconUrl} onFileChange={(file) => handleBrandingFileChange(file, 'faviconUrl')} />
                                </div>
                             </CollapsibleSection>
                        </div>
                        <div className="flex justify-end">
                            <button onClick={handleBrandingSettingsSave} disabled={isSaving} className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-end gap-2 disabled:bg-slate-400">
                                {isSaving ? <IconSpinner className="w-5 h-5" /> : <IconCheckCircle className="w-5 h-5" />}
                                {isSaving ? 'সংরক্ষণ করা হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
                            </button>
                        </div>
                    </div>
                );
            case 'appointments':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">অ্যাপয়েন্টমেন্ট সেটিংস</h3>
                        <div className="p-6 space-y-6">
                            <CollapsibleSection sectionKey="schedule" title="সময়সূচী" isOpen={openSections.includes('schedule')} onToggle={toggleSection}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="startTime" className="label-class">অফিস শুরু</label>
                                        <input type="time" id="startTime" name="startTime" value={appointmentScheduleSettings.startTime} onChange={handleScheduleSettingsChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="endTime" className="label-class">অফিস শেষ</label>
                                        <input type="time" id="endTime" name="endTime" value={appointmentScheduleSettings.endTime} onChange={handleScheduleSettingsChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="slotDuration" className="label-class">প্রতিটি স্লটের সময়কাল (মিনিট)</label>
                                        <input type="number" id="slotDuration" name="slotDuration" value={appointmentScheduleSettings.slotDuration} onChange={handleScheduleSettingsChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="dailyLimit" className="label-class">দৈনিক অ্যাপয়েন্টমেন্ট সীমা</label>
                                        <input type="number" id="dailyLimit" name="dailyLimit" value={appointmentScheduleSettings.dailyLimit} onChange={handleScheduleSettingsChange} className="input-class" />
                                    </div>
                                </div>
                            </CollapsibleSection>
                            <CollapsibleSection sectionKey="holidays" title="সাপ্তাহিক ও বিশেষ ছুটি" isOpen={openSections.includes('holidays')} onToggle={toggleSection}>
                                <div>
                                    <h4 className="font-semibold mb-2">সাপ্তাহিক বন্ধ</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                        {weekdays.map(day => (
                                            <label key={day} className="flex items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                                                <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                                                <span className="ml-2 text-sm text-slate-700 dark:text-slate-300">{day}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="pt-4 border-t dark:border-slate-700">
                                    <h4 className="font-semibold mb-2">বিশেষ ছুটি বা অ্যাপয়েন্টমেন্ট বাতিল</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="label-class">নির্দিষ্ট দিন বাতিল করুন</label>
                                            <input type="date" className="input-class" />
                                            <button onClick={handleCancelDay} className="mt-2 w-full px-4 py-2 bg-rose-100 text-rose-700 font-semibold rounded-lg hover:bg-rose-200 dark:bg-rose-900/50 dark:text-rose-300 dark:hover:bg-rose-800/60 text-sm">দিন বাতিল করুন</button>
                                        </div>
                                        <div>
                                            <label className="label-class">নির্দিষ্ট মাস বাতিল করুন</label>
                                            <input type="month" className="input-class" />
                                            <button onClick={handleCancelMonth} className="mt-2 w-full px-4 py-2 bg-rose-100 text-rose-700 font-semibold rounded-lg hover:bg-rose-200 dark:bg-rose-900/50 dark:text-rose-300 dark:hover:bg-rose-800/60 text-sm">মাস বাতিল করুন</button>
                                        </div>
                                    </div>
                                </div>
                            </CollapsibleSection>
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t dark:border-slate-700 text-right">
                            <button onClick={handleScheduleSave} className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-end gap-2">
                                <IconCheckCircle className="w-5 h-5" />
                                পরিবর্তন সংরক্ষণ করুন
                            </button>
                        </div>
                    </div>
                );
            case 'users':
                return (
                    <>
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                            <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-700">
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white">ব্যবহারকারী ও ভূমিকা ব্যবস্থাপনা</h3>
                                 <button onClick={handleOpenAddUser} className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2">
                                    <IconUserPlus className="w-5 h-5" />
                                    নতুন ব্যবহারকারী
                                </button>
                            </div>
                            <div className="p-6">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                        <thead className="bg-slate-50 dark:bg-slate-800">
                                            <tr>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">নাম</th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">ভূমিকা (Role)</th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">স্ট্যাটাস</th>
                                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-700">
                                            {users.map(user => (
                                                <tr key={user.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-slate-900 dark:text-white">{user.name}</div>
                                                        <div className="text-sm text-slate-500">{user.email}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{user.role}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300'}`}>{user.status}</span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                        <button onClick={() => handleOpenEditUser(user)} className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200 font-semibold">ইডিট</button>
                                                        <button onClick={() => handleDeleteUserWithConfirmation(user)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200 font-semibold">মুছুন</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </>
                );
            case 'features':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">ভূমিকা অনুযায়ী অনুমতি</h3>
                        <div className="p-6 space-y-6">
                            {rolesToManage.map(role => (
                                <CollapsibleSection key={role} sectionKey={role} title={`${role} Permissions`} isOpen={openSections.includes(role)} onToggle={toggleSection}>
                                    <div className="space-y-4">
                                        {Object.entries(permissionsConfig).map(([categoryKey, category]) => (
                                            <div key={categoryKey}>
                                                <h5 className="font-semibold text-slate-700 dark:text-slate-300">{category.label}</h5>
                                                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                                                    {Object.entries(category.actions).map(([actionKey, actionLabel]) => (
                                                        <label key={actionKey} className="flex items-center">
                                                            <input
                                                                type="checkbox"
                                                                checked={rolePermissions[role as keyof RolePermissions]?.[actionKey as PermissionAction] ?? false}
                                                                onChange={() => handlePermissionChange(role, actionKey as PermissionAction)}
                                                                disabled={role === UserRole.ADMIN}
                                                                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            />
                                                            <span className="ml-2 text-sm text-slate-600 dark:text-slate-400">{actionLabel}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CollapsibleSection>
                            ))}
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t dark:border-slate-700 text-right">
                            <button onClick={handleSavePermissions} className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">অনুমতি সংরক্ষণ করুন</button>
                        </div>
                    </div>
                );
            case 'instructions':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">প্র্যাকটিশনারের সাধারণ নির্দেশনাবলী</h3>
                        <div className="p-6 space-y-4">
                            <div>
                                <h4 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">নতুন নির্দেশনা যোগ করুন</h4>
                                <div className="flex gap-2">
                                    <input type="text" value={newInstruction} onChange={e => setNewInstruction(e.target.value)} placeholder="নির্দেশনা লিখুন..." className="flex-grow input-class" />
                                    <button onClick={handleAddInstruction} className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">যোগ করুন</button>
                                </div>
                            </div>
                             <div>
                                <h4 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">সংরক্ষিত নির্দেশনাবলী</h4>
                                <ul className="space-y-2 max-h-96 overflow-y-auto p-2 border rounded-md dark:border-slate-700">
                                    {practitionerInstructions.map((inst, index) => (
                                        <li key={index} className="flex justify-between items-center p-2 rounded-md bg-slate-50 dark:bg-slate-800/50">
                                            <span className="text-sm text-slate-800 dark:text-slate-200">{inst}</span>
                                            <button onClick={() => handleRemoveInstruction(inst)} className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full">
                                                <IconTrash className="w-4 h-4"/>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                );
            case 'diagnosisData':
                return (
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                            <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">সাধারণ প্রধান সমস্যা (Chief Complaints)</h3>
                            <div className="p-6 space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">নতুন সমস্যা যোগ করুন</h4>
                                    <div className="flex gap-2">
                                        <input type="text" value={newComplaint} onChange={e => setNewComplaint(e.target.value)} placeholder="সমস্যা লিখুন..." className="flex-grow input-class" />
                                        <button onClick={handleAddComplaint} className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">যোগ করুন</button>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">সংরক্ষিত সমস্যাসমূহ</h4>
                                    <ul className="space-y-2 max-h-60 overflow-y-auto p-2 border rounded-md dark:border-slate-700">
                                        {chiefComplaintsList.map((complaint, index) => (
                                            <li key={index} className="flex justify-between items-center p-2 rounded-md bg-slate-50 dark:bg-slate-800/50">
                                                <span className="text-sm text-slate-800 dark:text-slate-200">{complaint}</span>
                                                <button onClick={() => handleRemoveComplaint(complaint)} className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full"><IconTrash className="w-4 h-4"/></button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                            <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">সাধারণ রোগ নির্ণয় (Diagnoses)</h3>
                            <div className="p-6 space-y-4">
                                <div>
                                    <h4 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">নতুন রোগ নির্ণয় যোগ করুন</h4>
                                    <div className="flex gap-2">
                                        <input type="text" value={newDiagnosis} onChange={e => setNewDiagnosis(e.target.value)} placeholder="রোগ নির্ণয় লিখুন..." className="flex-grow input-class" />
                                        <button onClick={handleAddDiagnosis} className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">যোগ করুন</button>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2 text-slate-700 dark:text-slate-300">সংরক্ষিত রোগ নির্ণয়সমূহ</h4>
                                    <ul className="space-y-2 max-h-60 overflow-y-auto p-2 border rounded-md dark:border-slate-700">
                                        {diagnosesList.map((diag, index) => (
                                            <li key={index} className="flex justify-between items-center p-2 rounded-md bg-slate-50 dark:bg-slate-800/50">
                                                <span className="text-sm text-slate-800 dark:text-slate-200">{diag}</span>
                                                <button onClick={() => handleRemoveDiagnosis(diag)} className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full"><IconTrash className="w-4 h-4"/></button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'token':
                 return (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                             <div className="p-4 border-b dark:border-slate-700">
                                <Tabs tabs={[{id: 'design', label: t.designAndStyle}, {id: 'layout', label: t.layoutAndComponents}]} activeTab={tokenTab} onTabClick={(id) => setTokenTab(id as 'design'|'layout')} />
                            </div>
                            {tokenTab === 'design' && (
                                <div className="p-6 space-y-6">
                                    <CollapsibleSection sectionKey="printer" title={t.printerAndPaper} isOpen={openSections.includes('printer')} onToggle={toggleSection}>
                                        <div><label className="label-class">{t.printerType}</label>
                                            <select name="printerType" value={localTokenSettings.printerType} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class">
                                                <option value="web">Web Browser (PDF/Standard Printer)</option>
                                                <option value="escpos">ESC/POS Thermal Printer (Bluetooth)</option>
                                            </select>
                                        </div>
                                        {localTokenSettings.printerType === 'escpos' ? (
                                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border dark:border-slate-700 space-y-4">
                                                 <h4 className="font-semibold text-slate-800 dark:text-slate-200">Bluetooth Printer</h4>
                                                {isBluetoothSupported ? (
                                                    <>
                                                        {bluetoothDevice ? (
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                                                                    <IconBluetoothConnected className="w-5 h-5"/>
                                                                    <span className="font-semibold">{bluetoothDevice.name}</span>
                                                                </div>
                                                                <button onClick={handleDisconnectPrinter} className="px-3 py-1 bg-rose-100 text-rose-700 text-xs font-semibold rounded-md">সংযোগ বিচ্ছিন্ন করুন</button>
                                                            </div>
                                                        ) : (
                                                            <button onClick={handleConnectPrinter} disabled={isConnectingToPrinter} className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 disabled:bg-slate-400">
                                                                {isConnectingToPrinter ? <IconSpinner className="w-5 h-5"/> : <IconBluetooth className="w-5 h-5"/>}
                                                                {isConnectingToPrinter ? t.connecting : t.connectToPrinter}
                                                            </button>
                                                        )}
                                                        <button onClick={handlePrintTest} disabled={!bluetoothDevice || isProcessing} className="w-full text-sm flex items-center justify-center gap-2 px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 disabled:bg-slate-400">
                                                            {isProcessing ? <IconSpinner className="w-5 h-5"/> : <IconPrinter className="w-5 h-5"/>}
                                                            {t.printTestPage}
                                                        </button>
                                                    </>
                                                ) : (
                                                    <div className="p-3 bg-amber-50 dark:bg-amber-900/50 border-l-4 border-amber-400 text-amber-800 dark:text-amber-300">
                                                        <div className="flex">
                                                            <div className="flex-shrink-0">
                                                                <IconAlertTriangle className="h-5 w-5" />
                                                            </div>
                                                            <div className="ml-3">
                                                                <p className="text-sm font-semibold">{t.bluetoothNotSupported}</p>
                                                                <p className="text-xs mt-1">আপনার ব্রাউজার বা ডিভাইস ওয়েব ব্লুটুথ সমর্থন করে না। অনুগ্রহ করে ডেস্কটপ বা অ্যান্ড্রয়েডে একটি সাম্প্রতিক Chrome বা Edge ব্রাউজার ব্যবহার করুন।</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <>
                                                <div><label className="label-class">প্রিন্ট স্কেল (গুণক)</label><input type="number" step="0.1" name="printScale" value={localTokenSettings.printScale} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" /></div>
                                                <div className="pt-4 mt-4 border-t dark:border-slate-700">
                                                    <h4 className="font-semibold text-slate-800 dark:text-slate-200">মার্জিন (mm)</h4>
                                                    <p className="text-xs text-slate-500 mb-2">শুধুমাত্র ওয়েব প্রিন্টারের জন্য প্রযোজ্য।</p>
                                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                                                        <div>
                                                            <label className="label-class text-xs">উপরে</label>
                                                            <input type="number" step="0.1" name="marginTop" value={localTokenSettings.marginTop} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" />
                                                        </div>
                                                        <div>
                                                            <label className="label-class text-xs">নিচে</label>
                                                            <input type="number" step="0.1" name="marginBottom" value={localTokenSettings.marginBottom} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" />
                                                        </div>
                                                        <div>
                                                            <label className="label-class text-xs">বামে</label>
                                                            <input type="number" step="0.1" name="marginLeft" value={localTokenSettings.marginLeft} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" />
                                                        </div>
                                                        <div>
                                                            <label className="label-class text-xs">ডানে</label>
                                                            <input type="number" step="0.1" name="marginRight" value={localTokenSettings.marginRight} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                        <div><label className="label-class">পেপারের প্রস্থ (mm)</label>
                                            <div className="flex gap-2"><select onChange={handlePaperSizePresetChange} value={isCustomPaperWidth ? 'custom' : localTokenSettings.paperWidth} className="w-full mt-1 input-class"><option value="80">80mm (Thermal)</option><option value="58">58mm (Thermal)</option><option value="210">A4 (210mm)</option><option value="custom">কাস্টম</option></select>
                                                {isCustomPaperWidth && <input type="number" name="paperWidth" value={localTokenSettings.paperWidth} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" />}
                                            </div>
                                        </div>
                                    </CollapsibleSection>
                                    <CollapsibleSection sectionKey="logo_section" title="লোগো" isOpen={openSections.includes('logo_section')} onToggle={toggleSection}>
                                        <LogoUpload label="টোকেন লোগো" currentLogoUrl={localTokenSettings.logoUrl} onFileChange={(file) => handleTokenLogoChange(file)} />
                                        <div><label className="label-class">লোগোর প্রস্থ (px)</label><input type="number" name="logoWidth" value={localTokenSettings.logoWidth} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" /></div>
                                    </CollapsibleSection>
                                    <CollapsibleSection sectionKey="border" title="বর্ডার ও প্রান্ত" isOpen={openSections.includes('border')} onToggle={toggleSection}>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div><label className="label-class">বর্ডার প্রস্থ (px)</label><input type="number" name="borderWidth" value={localTokenSettings.borderWidth} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class" /></div>
                                            <div><label className="label-class">বর্ডার স্টাইল</label><select name="borderStyle" value={localTokenSettings.borderStyle} onChange={handleLocalTokenSettingsChange} className="w-full mt-1 input-class"><option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option></select></div>
                                        </div>
                                    </CollapsibleSection>
                                </div>
                            )}
                            {tokenTab === 'layout' && (
                                 <div className="p-6">
                                    <p className="text-sm text-slate-500 mb-4">টোকেনের উপাদানগুলো উপরে-নিচে টেনে এনে লেআউট সাজান।</p>
                                    <div className="space-y-2">
                                        {localTokenSettings.layout.map((component, index) => (
                                            <div key={component.id}
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, component)}
                                                onDragEnter={() => handleDragEnter(component.id)}
                                                onDragEnd={handleDragEnd}
                                                onDragOver={(e) => e.preventDefault()}
                                                onDrop={(e) => handleDrop(e, component)}
                                                className={`p-3 border rounded-lg flex items-start gap-3 transition-all duration-300 ${draggedItemId === component.id ? 'opacity-50' : ''} ${dropTargetId === component.id ? 'border-primary-500 border-2 -my-0.5' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'}`}
                                             >
                                                <div className="flex flex-col items-center gap-1">
                                                    <button onClick={() => handleMoveComponent(index, 'up')} disabled={index === 0} className="p-1 disabled:opacity-30"><IconArrowUp className="w-4 h-4"/></button>
                                                    <IconGripVertical className="w-5 h-5 text-slate-400 cursor-grab" />
                                                    <button onClick={() => handleMoveComponent(index, 'down')} disabled={index === localTokenSettings.layout.length - 1} className="p-1 disabled:opacity-30"><IconArrowDown className="w-4 h-4"/></button>
                                                </div>
                                                <div className="flex-grow">
                                                    <div className="flex justify-between items-center">
                                                        <span className="font-semibold text-slate-700 dark:text-slate-300">{getComponentName(component.type)}</span>
                                                        <div className="flex items-center gap-2">
                                                            <label className="relative inline-flex items-center cursor-pointer">
                                                                <input type="checkbox" checked={component.enabled} onChange={e => handleLayoutUpdate(index, { enabled: e.target.checked })} className="sr-only peer" />
                                                                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-500 peer-checked:bg-primary-600"></div>
                                                            </label>
                                                            <button onClick={() => handleRemoveComponent(component.id)} className="p-1 text-rose-500 hover:bg-rose-100 rounded-full"><IconTrash className="w-4 h-4"/></button>
                                                        </div>
                                                    </div>
                                                    {renderComponentOptions(component, index, handleLayoutUpdate)}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <AddComponentDropdown onAdd={handleAddComponent} />
                                </div>
                            )}
                            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t dark:border-slate-700 text-right">
                                <button onClick={handleTokenSettingsSave} className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">ডিজাইন সংরক্ষণ করুন</button>
                            </div>
                        </div>
                         <div className="lg:col-span-1">
                            <div className="sticky top-24">
                                <h4 className="font-semibold text-center mb-2">{t.livePreview}</h4>
                                <div className="p-4 bg-slate-100 dark:bg-slate-950 rounded-lg">
                                    <div 
                                        ref={tokenPreviewRef}
                                        id="printable-token-preview"
                                        className="bg-white text-black p-4 mx-auto shadow-lg" 
                                        style={{ 
                                            width: `${localTokenSettings.paperWidth}mm`, 
                                            fontFamily: localTokenSettings.fontFamily, 
                                            fontSize: `${localTokenSettings.baseFontSize}px`, 
                                            border: `${localTokenSettings.borderWidth}px ${localTokenSettings.borderStyle} #000000`, 
                                            borderRadius: `${localTokenSettings.borderRadius}px`,
                                            textAlign: localTokenSettings.textAlign as React.CSSProperties['textAlign'],
                                        }}
                                    >
                                        {localTokenSettings.layout.map(c => <TokenPreviewComponentRenderer key={c.id} component={c} settings={localTokenSettings} />)}
                                    </div>
                                </div>
                                <div className="mt-4 flex gap-2">
                                     <button onClick={handleDownloadPdf} disabled={isProcessing} className="w-full flex items-center justify-center p-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70 text-sm">
                                        {isProcessing ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconDownload className="w-5 h-5 mr-2"/>}
                                        PDF ডাউনলোড
                                    </button>
                                    <button onClick={handlePrintPreview} disabled={isProcessing} className="w-full flex items-center justify-center p-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors text-sm disabled:opacity-70">
                                        {isProcessing ? <IconSpinner className="w-5 h-5 mr-2"/> : <IconPrinter className="w-5 h-5 mr-2"/>}
                                        {localTokenSettings.printerType === 'escpos' ? 'POS প্রিন্ট' : 'প্রিন্ট'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'agreements':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">শর্তাবলী ও সম্মতি</h3>
                        <div className="p-6">
                             <div>
                                <label htmlFor="terms" className="label-class mb-2">অ্যাপয়েন্টমেন্ট বুকিং এর শর্তাবলী</label>
                                <textarea id="terms" rows={10} value={localAgreementSettings.termsAndConditions} onChange={(e) => setLocalAgreementSettings({ termsAndConditions: e.target.value })} className="w-full input-class"></textarea>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t dark:border-slate-700 text-right">
                            <button onClick={handleAgreementSettingsSave} className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">শর্তাবলী সংরক্ষণ করুন</button>
                        </div>
                    </div>
                );
            case 'email':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700 flex items-center gap-2"><IconMail className="w-6 h-6"/> Email (SMTP) Gateway</h3>
                        <form onSubmit={handleSaveSmtpSettings}>
                            <div className="p-6 space-y-6">
                                <p className="text-sm text-slate-500 dark:text-slate-400">অ্যাপয়েন্টমেন্ট কনফারমেশন, পাসওয়ার্ড রিসেট এবং অন্যান্য বিজ্ঞপ্তির জন্য ইমেল পাঠাতে আপনার SMTP পরিষেবা কনফিগার করুন।</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="smtp-host" className="label-class">SMTP Host</label>
                                        <input type="text" id="smtp-host" name="host" value={smtpSettings.host} onChange={handleSmtpChange} className="input-class" placeholder="smtp.mailgun.org"/>
                                    </div>
                                    <div>
                                        <label htmlFor="smtp-port" className="label-class">SMTP Port</label>
                                        <input type="text" id="smtp-port" name="port" value={smtpSettings.port} onChange={handleSmtpChange} className="input-class" placeholder="587"/>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="smtp-username" className="label-class">Username</label>
                                        <input type="text" id="smtp-username" name="username" value={smtpSettings.username} onChange={handleSmtpChange} className="input-class" placeholder="your_username"/>
                                    </div>
                                    <div className="relative">
                                        <label htmlFor="smtp-password" className="label-class">Password</label>
                                        <input
                                            type={visibility.smtpPass ? 'text' : 'password'}
                                            id="smtp-password"
                                            name="password"
                                            value={smtpSettings.password}
                                            onChange={handleSmtpChange}
                                            className="input-class pr-10"
                                            placeholder="••••••••"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setVisibility(v => ({...v, smtpPass: !v.smtpPass}))}
                                            className="absolute inset-y-0 right-0 top-6 pr-3 flex items-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                            aria-label="Toggle password visibility"
                                        >
                                            {visibility.smtpPass ? <IconEyeOff className="h-5 w-5" /> : <IconEye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="smtp-encryption" className="label-class">Encryption</label>
                                    <select id="smtp-encryption" name="encryption" value={smtpSettings.encryption} onChange={handleSmtpChange} className="input-class">
                                        <option value="None">None</option>
                                        <option value="SSL">SSL</option>
                                        <option value="TLS">TLS</option>
                                    </select>
                                </div>
                                <fieldset className="pt-4 border-t dark:border-slate-700">
                                    <legend className="text-md font-semibold text-slate-800 dark:text-slate-200">Sender Information</legend>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                                        <div>
                                            <label htmlFor="smtp-from-name" className="label-class">From Name</label>
                                            <input type="text" id="smtp-from-name" name="fromName" value={smtpSettings.fromName} onChange={handleSmtpChange} className="input-class" placeholder="Quranic Shifa Center"/>
                                        </div>
                                        <div>
                                            <label htmlFor="smtp-from-email" className="label-class">From Email</label>
                                            <input type="email" id="smtp-from-email" name="fromEmail" value={smtpSettings.fromEmail} onChange={handleSmtpChange} className="input-class" placeholder="noreply@shifa.center"/>
                                        </div>
                                    </div>
                                </fieldset>

                                <fieldset className="pt-4 border-t dark:border-slate-700">
                                    <legend className="text-md font-semibold text-slate-800 dark:text-slate-200">Test Connection</legend>
                                    <div className="mt-4 flex flex-col md:flex-row gap-2">
                                        <input
                                            type="email"
                                            value={testEmail}
                                            onChange={(e) => setTestEmail(e.target.value)}
                                            className="input-class flex-grow"
                                            placeholder="test@example.com"
                                        />
                                        <button type="button" onClick={handleSendTestEmail} disabled={isSendingTest} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition-colors disabled:bg-slate-400 flex items-center justify-center">
                                            {isSendingTest ? <IconSpinner className="w-5 h-5 mr-2" /> : null}
                                            {isSendingTest ? 'Sending...' : 'Send Test Email'}
                                        </button>
                                    </div>
                                </fieldset>
                            </div>
                            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t dark:border-slate-700 text-right">
                                <button type="submit" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">
                                    Save SMTP Settings
                                </button>
                            </div>
                        </form>
                    </div>
                );
            case 'sms':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700 flex items-center gap-2"><IconMessageSquare className="w-6 h-6"/> SMS Gateway</h3>
                        <form onSubmit={handleSaveSmsSettings}>
                            <div className="p-6 space-y-6">
                                <p className="text-sm text-slate-500 dark:text-slate-400">রোগীদের কাছে SMS পাঠাতে আপনার গেটওয়ে কনফিগার করুন। আমরা একটি কাস্টম HTTP API ইন্টিগ্রেশন সমর্থন করি।</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="sms-provider" className="label-class">Provider</label>
                                        <select id="sms-provider" name="provider" value={smsSettings.provider} onChange={handleSmsChange} className="input-class">
                                            <option value="custom">Custom HTTP API</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label htmlFor="sms-sender-id" className="label-class">Sender ID</label>
                                        <input type="text" id="sms-sender-id" name="senderId" value={smsSettings.senderId} onChange={handleSmsChange} className="input-class" placeholder="ShifaCenter"/>
                                    </div>
                                </div>
                                 <div>
                                    <label htmlFor="sms-api-url" className="label-class">API URL</label>
                                    <input type="text" id="sms-api-url" name="apiUrl" value={smsSettings.apiUrl} onChange={handleSmsChange} className="input-class" placeholder="https://api.sms-provider.com/v1/send"/>
                                     <p className="text-xs text-slate-500 mt-1">URL এ প্রাপকের নম্বর এবং বার্তার জন্য `{'{{number}}'}` এবং `{'{{message}}'}` প্লেসহোল্ডার ব্যবহার করুন।</p>
                                </div>
                                <div className="relative">
                                    <label htmlFor="sms-api-key" className="label-class">API Key / Auth Token</label>
                                    <input
                                        type={visibility.smsApi ? 'text' : 'password'}
                                        id="sms-api-key"
                                        name="apiKey"
                                        value={smsSettings.apiKey}
                                        onChange={handleSmsChange}
                                        className="input-class pr-10"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setVisibility(v => ({...v, smsApi: !v.smsApi}))}
                                        className="absolute inset-y-0 right-0 top-6 pr-3 flex items-center text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                        aria-label="Toggle API key visibility"
                                    >
                                        {visibility.smsApi ? <IconEyeOff className="h-5 w-5" /> : <IconEye className="h-5 w-5" />}
                                    </button>
                                </div>

                                <fieldset className="pt-4 border-t dark:border-slate-700">
                                    <legend className="text-md font-semibold text-slate-800 dark:text-slate-200">SMS Templates</legend>
                                    <p className="text-xs text-slate-500 mt-1 mb-4">Available placeholders: `{'{{patient_name}}'}`, `{'{{appointment_date}}'}`, `{'{{appointment_time}}'}`, `{'{{serial_number}}'}`</p>
                                    <div className="space-y-4">
                                        <div>
                                            <label htmlFor="sms-template-confirmation" className="label-class">Appointment Confirmation</label>
                                            <textarea id="sms-template-confirmation" name="confirmation" value={smsTemplates.confirmation} onChange={handleSmsTemplateChange} rows={3} className="input-class"/>
                                        </div>
                                        <div>
                                            <label htmlFor="sms-template-reminder" className="label-class">Appointment Reminder</label>
                                            <textarea id="sms-template-reminder" name="reminder" value={smsTemplates.reminder} onChange={handleSmsTemplateChange} rows={3} className="input-class"/>
                                        </div>
                                    </div>
                                </fieldset>
                                
                                <fieldset className="pt-4 border-t dark:border-slate-700">
                                    <legend className="text-md font-semibold text-slate-800 dark:text-slate-200">Send Test SMS</legend>
                                    <div className="mt-4 flex flex-col md:flex-row gap-2">
                                        <input
                                            type="tel"
                                            value={testSms.number}
                                            onChange={(e) => setTestSms(prev => ({...prev, number: e.target.value}))}
                                            className="input-class"
                                            placeholder="01xxxxxxxxx"
                                        />
                                        <button type="button" onClick={handleSendTestSms} disabled={isSendingTestSms} className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition-colors disabled:bg-slate-400 flex items-center justify-center">
                                            {isSendingTestSms ? <IconSpinner className="w-5 h-5 mr-2" /> : null}
                                            {isSendingTestSms ? 'Sending...' : 'Send Test SMS'}
                                        </button>
                                    </div>
                                </fieldset>
                            </div>
                             <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t dark:border-slate-700 text-right">
                                <button type="submit" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">
                                    Save SMS Settings
                                </button>
                            </div>
                        </form>
                    </div>
                );
            case 'calling':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700 flex items-center gap-2"><IconVolume2 className="w-6 h-6"/> রোগী কল ও ঘোষণা</h3>
                        <div className="p-6 space-y-6">
                            <CollapsibleSection sectionKey="callConfig" title="সাধারণ কনফিগারেশন" isOpen={openSections.includes('callConfig')} onToggle={toggleSection}>
                                <div className="space-y-4">
                                    <label className="flex items-center"><input type="checkbox" checked={localAnnouncementSettings.enableVoice} onChange={e => handleAnnouncementChange('enableVoice', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"/> <span className="ml-2">ভয়েস ঘোষণা চালু করুন</span></label>
                                    <label className="flex items-center"><input type="checkbox" checked={localAnnouncementSettings.enablePublicDisplay} onChange={e => handleAnnouncementChange('enablePublicDisplay', e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"/> <span className="ml-2">পাবলিক ডিসপ্লে চালু করুন</span></label>
                                </div>
                            </CollapsibleSection>
                            <CollapsibleSection sectionKey="pushNotifications" title={<><IconBellRing className="w-5 h-5 mr-2"/>পুশ নোটিফিকেশন</>} isOpen={openSections.includes('pushNotifications')} onToggle={toggleSection}>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-semibold text-slate-700 dark:text-slate-300">নতুন অ্যাপয়েন্টমেন্ট নোটিফিকেশন</h4>
                                        <p className="text-sm text-slate-500 mt-1">নতুন অ্যাপয়েন্টমেন্ট বুক করা হলে কোন ব্যবহারকারী ভূমিকার জন্য পুশ নোটিফিকেশন পাঠানো হবে তা নির্বাচন করুন।</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        {[UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT, UserRole.PRACTITIONER].map(role => (
                                            <label key={role} className="flex items-center p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={(localAnnouncementSettings.pushNotificationRoles || []).includes(role)}
                                                    onChange={e => handlePushRoleChange(role, e.target.checked)}
                                                    className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                                />
                                                <span className="ml-3 text-slate-700 dark:text-slate-300">{role}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </CollapsibleSection>
                            <CollapsibleSection sectionKey="voiceTemplates" title="ভয়েস টেমপ্লেট ও অডিও" isOpen={openSections.includes('voiceTemplates')} onToggle={toggleSection}>
                                 <div className="space-y-4">
                                     <div className="pt-4 border-t dark:border-slate-700">
                                        <label className="label-class">রোগী কল করার ভয়েস টেমপ্লেট</label>
                                        <input type="text" value={localAnnouncementSettings.callPatientVoiceTemplate} onChange={e => handleAnnouncementChange('callPatientVoiceTemplate', e.target.value)} className="input-class" />
                                        <p className="text-xs text-slate-500 mt-1">ভেরিয়েবল: `{'{{serial_number}}'}`, `{'{{patient_name}}'}`</p>
                                    </div>
                                    <AudioUpload label="পরবর্তী রোগী কল (অডিও ফলব্যাক)" audioUrl={localAnnouncementSettings.callNextVoiceUrl} onFileChange={(file) => handleAudioFileChange('callNextVoiceUrl', file)} />
                                     <AudioUpload label="নামাজের বিরতি (অডিও ফাইল)" audioUrl={localAnnouncementSettings.prayerBreakVoiceUrl} onFileChange={(file) => handleAudioFileChange('prayerBreakVoiceUrl', file)} />
                                     <AudioUpload label="সাধারণ বিরতি (অডিও ফাইল)" audioUrl={localAnnouncementSettings.generalBreakVoiceUrl} onFileChange={(file) => handleAudioFileChange('generalBreakVoiceUrl', file)} />
                                </div>
                            </CollapsibleSection>
                            <CollapsibleSection sectionKey="callActions" title="তাৎক্ষণিক ঘোষণা" isOpen={openSections.includes('callActions')} onToggle={toggleSection}>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button onClick={() => onGeneralAnnouncement('prayer')} className="w-full px-4 py-2 bg-sky-100 text-sky-700 font-semibold rounded-lg hover:bg-sky-200">নামাজের বিরতির ঘোষণা</button>
                                    <button onClick={() => onGeneralAnnouncement('break')} className="w-full px-4 py-2 bg-amber-100 text-amber-700 font-semibold rounded-lg hover:bg-amber-200">সাধারণ বিরতির ঘোষণা</button>
                                </div>
                            </CollapsibleSection>
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 border-t dark:border-slate-700 text-right"><button onClick={handleAnnouncementSettingsSave} className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">সেটিংস সংরক্ষণ করুন</button></div>
                    </div>
                );
             case 'danger':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border-2 border-rose-500 dark:border-rose-600">
                        <h3 className="text-xl font-bold p-6 border-b text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-700 flex items-center gap-2"><IconAlertTriangle className="w-6 h-6"/> ডেঞ্জার জোন</h3>
                        <div className="p-6 space-y-4">
                            <div>
                                <h4 className="font-semibold text-slate-800 dark:text-slate-200">সফটওয়্যার রিসেট</h4>
                                <p className="text-sm text-slate-500 mb-2">এই কাজটি করলে সফটওয়্যারের সকল ডেটা মুছে যাবে এবং সিস্টেমটি ফ্যাক্টরি ডিফল্টে ফিরে আসবে। এটি ফেরানো যাবে না।</p>
                                <button className="px-4 py-2 bg-rose-600 text-white font-semibold rounded-lg hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600">সফটওয়্যার রিসেট করুন</button>
                            </div>
                        </div>
                    </div>
                );
            case 'articles':
                return (
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                        <h3 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">শিক্ষামূলক আর্টিকেল ম্যানেজমেন্ট</h3>
                        <div className="p-6 space-y-4">
                            <div>
                                <label htmlFor="articleTitle" className="label-class">আর্টিকেলের শিরোনাম</label>
                                <input id="articleTitle" type="text" value={newArticleData.title} onChange={e => setNewArticleData(p => ({ ...p, title: e.target.value }))} className="input-class" />
                            </div>
                            <div>
                                <label htmlFor="articleContent" className="label-class">আর্টিকেলের বিবরণ</label>
                                <textarea id="articleContent" value={newArticleData.content} onChange={e => setNewArticleData(p => ({ ...p, content: e.target.value }))} rows={8} className="input-class"></textarea>
                            </div>
                            <div className="flex justify-between items-center">
                                <button onClick={handleGenerateWithAI} disabled={isGeneratingArticle} className="flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 font-semibold rounded-lg hover:bg-primary-200 dark:bg-primary-900/50 dark:text-primary-300 dark:hover:bg-primary-800/60 disabled:opacity-50">
                                    {isGeneratingArticle ? <IconSpinner className="w-5 h-5" /> : '✨'}
                                    {isGeneratingArticle ? 'জেনারেট হচ্ছে...' : 'AI দিয়ে তৈরি করুন'}
                                </button>
                                <button onClick={handleArticleSubmit} className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">আর্টিকেল যোগ করুন</button>
                            </div>
                        </div>
                        <div className="p-6 border-t dark:border-slate-700">
                            <h4 className="font-semibold mb-2">প্রকাশিত আর্টিকেল ({articles.length})</h4>
                            <ul className="space-y-2 max-h-64 overflow-y-auto">
                                {articles.map(article => (
                                    <li key={article.id} className="flex justify-between items-center p-2 rounded-md bg-slate-50 dark:bg-slate-800/50">
                                        <span>{article.title}</span>
                                        <div className="flex gap-2">
                                            <button className="p-1.5 text-sky-600 hover:bg-sky-100 rounded-full"><IconEdit className="w-4 h-4"/></button>
                                            <button className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-full"><IconTrash className="w-4 h-4"/></button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };
    
    const tabs: { id: Tab, title: string, icon: React.FC<{className?:string}> }[] = [
        { id: 'branding', title: t.brandingAndGeneral, icon: IconImage },
        { id: 'appointments', title: t.appointments, icon: IconCalendar },
        { id: 'users', title: t.usersAndPermissions, icon: IconUsers },
        { id: 'token', title: t.serialToken, icon: IconTicket },
        { id: 'calling', title: t.callingAndAnnouncements, icon: IconVolume2 },
        { id: 'diagnosisData', title: t.diagnosisData, icon: IconClipboardList },
        { id: 'instructions', title: t.generalAdvice, icon: IconFileText },
        { id: 'agreements', title: t.terms, icon: IconCheckCircle },
        { id: 'articles', title: t.educationalArticles, icon: IconBookOpen },
        { id: 'email', title: t.emailGateway, icon: IconMail },
        { id: 'sms', title: t.smsGateway, icon: IconMessageSquare },
        { id: 'danger', title: t.dangerZone, icon: IconAlertTriangle },
    ];
    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {isConfirmationModalOpen && modalContent && (
                <ConfirmationModal 
                    isOpen={isConfirmationModalOpen} 
                    onClose={() => setIsConfirmationModalOpen(false)} 
                    onConfirm={() => { modalContent.onConfirm(); setIsConfirmationModalOpen(false); }}
                    {...modalContent}
                />
            )}
            {isUserModalOpen && (
                <UserEditModal 
                    isOpen={isUserModalOpen}
                    onClose={() => setIsUserModalOpen(false)}
                    userToEdit={editingUser}
                    onSave={handleSaveUser}
                    onResetPassword={handleResetPasswordWithConfirmation}
                />
            )}
            <div className="md:col-span-1">
                <h2 className="text-2xl font-bold mb-4">{t.systemSettings}</h2>
                <div className="space-y-1">
                    {tabs.map(tab => <TabButton key={tab.id} tabId={tab.id} title={tab.title} icon={tab.icon} isActive={activeTab === tab.id} onClick={setActiveTab} />)}
                </div>
            </div>
            <div className="md:col-span-3">
                {renderContent()}
            </div>
        </div>
    );
};

export default SystemSettings;