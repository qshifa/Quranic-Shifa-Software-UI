// /context/AppContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
    Patient, Appointment, InventoryItem, AuditLogEntry, User, Task, EducationalArticle, 
    Practitioner, UserRole, TokenSettings, BrandingSettings, AnnouncementSettings, BluetoothDevice, RolePermissions, PermissionAction
} from '../types';
import { MOCK_DATA } from '../lib/mock-data';
import { translations, TranslationKeys } from '../lib/translations';

// Define the shape of the application state
interface AppState {
    patients: Patient[];
    appointments: Appointment[];
    inventory: InventoryItem[];
    auditLogs: AuditLogEntry[];
    users: User[];
    tasks: Task[];
    articles: EducationalArticle[];
    practitioners: Practitioner[];
    language: 'bn' | 'en';
    currentUserRole: UserRole | null;
    // Settings
    rolePermissions: RolePermissions;
    tokenSettings: TokenSettings;
    brandingSettings: BrandingSettings;
    agreementSettings: { termsAndConditions: string };
    announcementSettings: AnnouncementSettings;
    practitionerInstructions: string[];
    chiefComplaintsList: string[];
    diagnosesList: string[];
    // Bluetooth Printer State
    bluetoothDevice: BluetoothDevice | null;
    isConnectingToPrinter: boolean;
}

// Define the shape of the context value, including async action handlers
interface AppContextType {
    state: AppState;
    setLanguage: React.Dispatch<React.SetStateAction<'bn' | 'en'>>;
    setCurrentUserRole: React.Dispatch<React.SetStateAction<UserRole | null>>;
    t: TranslationKeys;
    hasPermission: (action: PermissionAction) => boolean;
    
    // Async actions that interact with the backend
    addPatient: (patientData: Omit<Patient, 'id'>) => Promise<Patient>;
    updatePatient: (updatedPatient: Patient) => Promise<void>;
    updatePractitioner: (updatedPractitioner: Practitioner) => Promise<void>;
    addAppointment: (appointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>) => Promise<Appointment>;
    updateAppointment: (updatedAppointment: Appointment) => Promise<void>;
    updateAppointmentStatus: (id: string, status: Appointment['status'], reason?: string) => Promise<void>;
    
    setTokenSettings: (newSettings: TokenSettings) => Promise<void>;
    setBrandingSettings: (newSettings: BrandingSettings) => Promise<void>;
    setAgreementSettings: (newSettings: { termsAndConditions: string; }) => Promise<void>;
    setAnnouncementSettings: (newSettings: AnnouncementSettings) => Promise<void>;
    setPractitionerInstructions: (instructions: string[]) => Promise<void>;
    setChiefComplaintsList: (complaints: string[]) => Promise<void>;
    setDiagnosesList: (diagnoses: string[]) => Promise<void>;
    
    addUser: (newUser: Omit<User, 'id'> & { password?: string }) => Promise<void>;
    updateUser: (updatedUser: User) => Promise<void>;
    deleteUser: (userId: string) => Promise<void>;
    resetUserPassword: (userId: string) => Promise<void>;
    addTask: (text: string, role: UserRole.PRACTITIONER | UserRole.RECEPTIONIST) => Promise<void>;
    toggleTask: (taskId: string) => Promise<void>;
    reorderTasks: (reorderedTasks: Task[]) => Promise<void>;
    addArticle: (newArticle: Omit<EducationalArticle, 'id'>) => Promise<void>;
    updateRolePermissions: (permissions: RolePermissions) => Promise<void>;

    // Local UI state setters
    setBluetoothDevice: React.Dispatch<React.SetStateAction<BluetoothDevice | null>>;
    setIsConnectingToPrinter: React.Dispatch<React.SetStateAction<boolean>>;
    loading: boolean;
    error: string | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [loading, setLoading] = useState(false); // No initial loading
    const [error, setError] = useState<string | null>(null);
    
    // Initialize state from MOCK_DATA
    const [state, setState] = useState<Omit<AppState, 'language' | 'currentUserRole' | 'bluetoothDevice' | 'isConnectingToPrinter'>>({
        patients: MOCK_DATA.patients,
        appointments: MOCK_DATA.appointments.map((a: any) => ({...a, date: new Date(a.date)})),
        inventory: MOCK_DATA.inventory,
        auditLogs: MOCK_DATA.auditLogs.map((l: any) => ({...l, timestamp: new Date(l.timestamp)})),
        users: MOCK_DATA.users,
        tasks: MOCK_DATA.tasks.map((t: any) => ({...t, createdAt: new Date(t.createdAt)})),
        articles: MOCK_DATA.articles.map((a: any) => ({...a, publishedDate: new Date(a.publishedDate)})),
        practitioners: MOCK_DATA.practitioners,
        tokenSettings: MOCK_DATA.tokenSettings,
        brandingSettings: MOCK_DATA.brandingSettings,
        agreementSettings: MOCK_DATA.agreementSettings,
        announcementSettings: MOCK_DATA.announcementSettings,
        practitionerInstructions: MOCK_DATA.practitionerInstructions,
        chiefComplaintsList: MOCK_DATA.chiefComplaintsList,
        diagnosesList: MOCK_DATA.diagnosesList,
        rolePermissions: MOCK_DATA.rolePermissions,
    });

    const [language, setLanguage] = useState<'bn' | 'en'>(() => (localStorage.getItem('language') as 'bn' | 'en') || 'bn');
    const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null);
    const t = translations[language];
    
    const [bluetoothDevice, setBluetoothDevice] = useState<BluetoothDevice | null>(null);
    const [isConnectingToPrinter, setIsConnectingToPrinter] = useState(false);

    const hasPermission = (action: PermissionAction): boolean => {
        if (!currentUserRole) return false;
        if (currentUserRole === UserRole.ADMIN) return true;
        return !!state.rolePermissions[currentUserRole]?.[action];
    };
    
    // Helper to simulate async behavior and update state
    const simulateApiCall = <T,>(data: T, delay = 300): Promise<T> => {
        return new Promise(resolve => setTimeout(() => resolve(data), delay));
    };

    // All async functions now manipulate local state
    
    const addPatient = async (patientData: Omit<Patient, 'id'>) => {
        const newPatient: Patient = {
            ...patientData,
            id: `P${Date.now()}`,
        };
        const updated = await simulateApiCall(newPatient);
        setState(prev => ({ ...prev, patients: [...prev.patients, updated] }));
        return updated;
    };
    
    const updatePatient = async (updatedPatient: Patient) => {
        const updated = await simulateApiCall(updatedPatient);
        setState(prev => ({...prev, patients: prev.patients.map(p => p.id === updated.id ? updated : p)}));
    };

    const updatePractitioner = async (updatedPractitioner: Practitioner) => {
        const updated = await simulateApiCall(updatedPractitioner);
        setState(prev => ({...prev, practitioners: prev.practitioners.map(p => p.id === updated.id ? updated : p)}));
    };

    const addAppointment = async (appointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>) => {
        const patient = state.patients.find(p => p.id === appointmentData.patientId);
        if (!patient) throw new Error("Patient not found");
        
        const newAppointment: Appointment = {
            ...appointmentData,
            id: `APP-${Date.now()}`,
            patientName: patient.name,
            qrCodeData: JSON.stringify({ appId: `APP-${Date.now()}`, patientId: patient.id }),
            serialNumber: undefined, // Serial is assigned at check-in
        };
        const updated = await simulateApiCall(newAppointment);
        setState(prev => ({...prev, appointments: [...prev.appointments, updated]}));
        return updated;
    };
    
    const updateAppointment = async (updatedAppointment: Appointment) => {
        const updated = await simulateApiCall(updatedAppointment);
        setState(prev => ({...prev, appointments: prev.appointments.map(a => a.id === updated.id ? { ...updated, date: new Date(updated.date) } : a)}));
    };
    
    const updateAppointmentStatus = async (id: string, status: Appointment['status'], reason?: string) => {
        let updatedAppointment: Appointment | null = null;
        setState(prev => {
            const newAppointments = prev.appointments.map(a => {
                if (a.id === id) {
                    updatedAppointment = { ...a, status };
                    if (status === 'Cancelled' && reason) {
                        updatedAppointment.cancellationReason = reason;
                    }
                    if (status === 'Checked-in' && !a.serialNumber) {
                        const todayStr = new Date().toDateString();
                        const todaySerials = prev.appointments
                            .filter(app => new Date(app.date).toDateString() === todayStr && app.serialNumber)
                            .map(app => app.serialNumber!);
                        const maxSerial = Math.max(0, ...todaySerials);
                        updatedAppointment.serialNumber = maxSerial + 1;
                    }
                    return updatedAppointment;
                }
                return a;
            });
            return { ...prev, appointments: newAppointments };
        });
        await simulateApiCall(null);
    };

    const createSettingsUpdater = (key: keyof AppState) => {
        return async (newValue: any) => {
            await simulateApiCall(null);
            setState(prev => ({ ...prev, [key]: newValue }));
        };
    };

    const addUser = async (newUser: Omit<User, 'id'> & { password?: string }) => {
        const { password, ...userData } = newUser; // Don't store password in client state
        const createdUser: User = {
            ...userData,
            id: `U${Date.now()}`,
        };
        const updated = await simulateApiCall(createdUser);
        setState(prev => ({...prev, users: [...prev.users, updated]}));
    };
    
    const updateUser = async (updatedUser: User) => {
        const updated = await simulateApiCall(updatedUser);
        setState(prev => ({...prev, users: prev.users.map(u => u.id === updated.id ? updated : u)}));
    };

    const deleteUser = async (userId: string) => {
        await simulateApiCall(null);
        setState(prev => ({...prev, users: prev.users.filter(u => u.id !== userId)}));
    };

    const resetUserPassword = async (userId: string) => {
        console.log(`(Mock) Password reset for user ${userId}`);
        await simulateApiCall(null);
    };

    const addTask = async (text: string, role: UserRole.PRACTITIONER | UserRole.RECEPTIONIST) => {
        const newTask: Task = { id: `T${Date.now()}`, text, isCompleted: false, role, createdAt: new Date() };
        const updated = await simulateApiCall(newTask);
        setState(prev => ({...prev, tasks: [updated, ...prev.tasks].sort((a,b) => Number(a.isCompleted) - Number(b.isCompleted)) }));
    };

    const toggleTask = async (taskId: string) => {
        await simulateApiCall(null);
        setState(prev => ({...prev, tasks: prev.tasks.map(t => t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t).sort((a,b) => Number(a.isCompleted) - Number(b.isCompleted)) }));
    };

    const reorderTasks = async (reorderedTasks: Task[]) => {
        await simulateApiCall(null);
        setState(prev => ({ ...prev, tasks: reorderedTasks }));
    };
    
    const addArticle = async (newArticleData: Omit<EducationalArticle, 'id'>) => {
        const newArticle: EducationalArticle = {
            ...newArticleData,
            id: `A${Date.now()}`,
            publishedDate: new Date(),
        };
        const updated = await simulateApiCall(newArticle);
        setState(prev => ({...prev, articles: [updated, ...prev.articles]}));
    };

    const value: AppContextType = {
        state: { ...state, language, currentUserRole, bluetoothDevice, isConnectingToPrinter },
        loading, error, t, setLanguage, setCurrentUserRole, hasPermission,
        
        addPatient, updatePatient, updatePractitioner, addAppointment, updateAppointment, updateAppointmentStatus,
        setTokenSettings: createSettingsUpdater('tokenSettings'),
        setBrandingSettings: createSettingsUpdater('brandingSettings'),
        setAgreementSettings: createSettingsUpdater('agreementSettings'),
        setAnnouncementSettings: createSettingsUpdater('announcementSettings'),
        setPractitionerInstructions: createSettingsUpdater('practitionerInstructions'),
        setChiefComplaintsList: createSettingsUpdater('chiefComplaintsList'),
        setDiagnosesList: createSettingsUpdater('diagnosesList'),
        updateRolePermissions: createSettingsUpdater('rolePermissions'),
        
        addUser, updateUser, deleteUser, resetUserPassword, addTask, toggleTask, reorderTasks, addArticle,
        setBluetoothDevice, setIsConnectingToPrinter,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};