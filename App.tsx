import React, { useState, useEffect } from 'react';
import { UserRole, View, Patient, Appointment, AdditionalMember, User, Task, EducationalArticle, Practitioner } from './types';
import PatientRegistration from './pages/PatientRegistration';
import PatientDashboard from './pages/PatientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ReceptionDashboard from './pages/ReceptionDashboard';
import UserProfileEdit from './pages/UserProfileEdit';
import PractitionerProfileEdit from './pages/PractitionerProfileEdit';
import PractitionerDashboard from './pages/PractitionerDashboard';
import AppointmentBooking from './pages/AppointmentBooking';
import Appointments from './pages/Appointments';
import CheckInVerification from './pages/PatientVerification';
import PatientDetails from './pages/PatientDetails';
import { IconSun, IconMoon, IconUser, IconStethoscope, IconCalculator, IconBriefcase, IconShield, IconFontSize, IconClipboardList, IconX, IconSpinner, IconAlertTriangle } from './components/Icons';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import PatientManagement from './pages/PatientManagement';
import Finance from './pages/Finance';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import SystemSettings from './pages/SystemSettings';
import AuditLog from './pages/AuditLog';
import DiagnosisForm from './pages/DiagnosisForm';
import PrescriptionGenerator from './pages/PrescriptionGenerator';
import PatientEdit from './pages/PatientEdit';
import PrintToken from './components/PrintToken';
import PractitionerProfile from './pages/PractitionerProfile';
import Toast, { ToastType } from './components/Toast';
import BottomNavBar from './components/BottomNavBar';
import ConfirmationModal from './components/ConfirmationModal';
import EducationalContent from './pages/EducationalContent';
import { useAppContext } from './context/AppContext';

interface RoleCardProps {
    role: UserRole;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    colorClass: string;
    onClick: (role: UserRole) => void;
    enterText: string;
}

const RoleCard: React.FC<RoleCardProps> = ({ role, title, description, icon: Icon, colorClass, onClick, enterText }) => (
    <button
        onClick={() => onClick(role)}
        className={`group relative p-8 w-full text-left bg-[--bg-card] rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden border border-[--border-default]`}
    >
        <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${colorClass} opacity-10 group-hover:opacity-20 transition-opacity duration-300`}></div>
        <div className="relative z-10 flex flex-col items-start h-full">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClass} text-white shadow-lg`}>
                 <Icon className="w-8 h-8" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-[--text-heading]">{title}</h2>
            <p className="mt-2 text-base text-[--text-muted] flex-grow">{description}</p>
            <span className="mt-6 text-sm font-bold text-[--color-primary] group-hover:underline flex items-center">
                {enterText} <span className="ml-1 transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
            </span>
        </div>
    </button>
);

const SecurityTip: React.FC = () => {
    const { t } = useAppContext();
    const [isVisible, setIsVisible] = useState(true);
    const [isClosing, setIsClosing] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    const tips = [
        t.securityTip1,
        t.securityTip2,
        t.securityTip3,
    ];

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => setIsVisible(false), 300); // match animation duration
    };

    const handleNext = () => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % tips.length);
    };

    const handlePrev = () => {
        setCurrentIndex((prevIndex) => (prevIndex - 1 + tips.length) % tips.length);
    };

    if (!isVisible) {
        return null;
    }

    const ChevronLeft = ({ className }: { className?: string }) => (
      <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    );
    const ChevronRight = ({ className }: { className?: string }) => (
      <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    );

    return (
        <div className={`fixed bottom-4 right-4 max-w-sm p-4 bg-[--bg-soft] border-l-4 border-[--color-primary] rounded-lg shadow-2xl z-20 ${isClosing ? 'animate-fade-out-down' : 'animate-fade-in-up'}`}>
            <div className="flex">
                <div className="flex-shrink-0">
                    <IconShield className="h-6 w-6 text-[--color-primary]" />
                </div>
                <div className="ml-3 flex-grow">
                    <p className="text-sm font-semibold text-[--text-heading]">{t.securityTip}</p>
                    <p className="mt-1 text-sm text-[--text-default]">{tips[currentIndex]}</p>
                </div>
                <div className="ml-4 -mr-1 flex-shrink-0 flex flex-col items-center justify-between">
                    <button onClick={handleClose} className="p-1 rounded-full text-[--text-muted] hover:bg-[--border-default] transition-colors">
                        <IconX className="w-4 h-4" />
                    </button>
                    <div className="flex items-center mt-2">
                        <button onClick={handlePrev} className="p-1 rounded-full text-[--text-muted] hover:bg-[--border-default] transition-colors">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={handleNext} className="p-1 rounded-full text-[--text-muted] hover:bg-[--border-default] transition-colors">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const playTTSAnnouncement = (text: string, lang: 'bn-BD' | 'en-US') => {
    if ('speechSynthesis' in window) {
        const getVoicesAndSpeak = () => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            const voices = window.speechSynthesis.getVoices();
            const bnVoice = voices.find(voice => voice.lang === 'bn-BD');
            if (bnVoice) {
                utterance.voice = bnVoice;
            }
            utterance.rate = 0.9;
            utterance.pitch = 1;
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        };

        if (window.speechSynthesis.getVoices().length === 0) {
            window.speechSynthesis.onvoiceschanged = getVoicesAndSpeak;
        } else {
            getVoicesAndSpeak();
        }
    } else {
        console.warn("Browser does not support Speech Synthesis.");
    }
};

const App = () => {
  const {
    state,
    setLanguage,
    setCurrentUserRole,
    t,
    // Async actions
    addPatient,
    updatePatient,
    updatePractitioner,
    addAppointment,
    updateAppointment,
    updateAppointmentStatus,
    setTokenSettings,
    setBrandingSettings,
    setAgreementSettings,
    setAnnouncementSettings,
    setPractitionerInstructions,
    setChiefComplaintsList,
    setDiagnosesList,
    updateRolePermissions,
    addUser, updateUser, deleteUser, resetUserPassword, addTask, toggleTask, reorderTasks, addArticle,
    loading,
    error,
  } = useAppContext();

  const {
      patients,
      appointments,
      inventory,
      auditLogs,
      users,
      tasks,
      articles,
      practitioners,
      rolePermissions,
      tokenSettings,
      brandingSettings,
      agreementSettings,
      announcementSettings,
      practitionerInstructions,
      chiefComplaintsList,
      diagnosesList,
      language,
      currentUserRole: userRole,
  } = state;

  const [currentView, setCurrentView] = useState<View>(View.LOGIN);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [textSize, setTextSize] = useState(localStorage.getItem('textSize') || 'normal');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [selectedPractitionerId, setSelectedPractitionerId] = useState<string | null>(null);
  const [currentlyCalledPatientId, setCurrentlyCalledPatientId] = useState<string | null>(null);
  const [audioToPlay, setAudioToPlay] = useState<string | null>(null);
  
  const [callingState, setCallingState] = useState<{ appointmentId: string; timerId: ReturnType<typeof setTimeout>; callCount: 1 | 2; } | null>(null);

  const [appointmentToPrintId, setAppointmentToPrintId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState<{
      title: string;
      message: React.ReactNode;
      onConfirm: () => void;
      confirmText: string;
      variant?: 'danger' | 'warning';
  } | null>(null);

  const [cancellationReasonInput, setCancellationReasonInput] = useState('');

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
  };
  
  const openConfirmationModal = (title: string, message: React.ReactNode, onConfirm: () => void, confirmText: string, variant: 'danger' | 'warning' = 'danger') => {
    setModalContent({ title, message, onConfirm, confirmText, variant });
    setIsConfirmationModalOpen(true);
  };
  
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('text-size-large', textSize === 'large');
    localStorage.setItem('textSize', textSize);
  }, [textSize]);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('language', language);
  }, [language]);

   useEffect(() => {
        const favicon = document.getElementById('favicon');
        if (favicon && brandingSettings.faviconUrl) {
            favicon.setAttribute('href', brandingSettings.faviconUrl);
        }
    }, [brandingSettings.faviconUrl]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const toggleTextSize = () => {
    setTextSize(prevSize => (prevSize === 'normal' ? 'large' : 'normal'));
  };
  
  const toggleLanguage = () => {
    setLanguage(prevLang => (prevLang === 'en' ? 'bn' : 'en'));
  };

  const navigate = (view: View) => setCurrentView(view);

  const handleRoleSelect = (role: UserRole) => {
    setCurrentUserRole(role);
    if (role === UserRole.PATIENT) {
      navigate(View.PATIENT_DASHBOARD);
    } else if (role === UserRole.RECEPTIONIST || role === UserRole.ASSISTANT) {
      navigate(View.RECEPTION_DASHBOARD);
    } else if (role === UserRole.PRACTITIONER) {
      navigate(View.PRACTITIONER_DASHBOARD);
    } else if (role === UserRole.ADMIN) {
      navigate(View.ADMIN_DASHBOARD);
    } else if (role === UserRole.ACCOUNTANT) {
      navigate(View.FINANCE);
    }
  };
  
  const handleLogout = () => {
    setCurrentUserRole(null);
    setSelectedPatientId(null);
    setSelectedPractitionerId(null);
    setCurrentView(View.LOGIN);
  };

  const handleProfileClick = () => {
    navigate(View.PROFILE);
  };

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    navigate(View.PATIENT_DETAILS);
  };

  const handleSelectPractitioner = (practitionerId: string) => {
    setSelectedPractitionerId(practitionerId);
    // There is no specific practitioner profile view anymore,
    // but this function is kept for potential future use or for the bottom nav bar logic.
  };

  const handleStartDiagnosis = async (appointmentId: string) => {
    const app = appointments.find(a => a.id === appointmentId);
    if (app) {
        setSelectedAppointmentId(appointmentId);
        setSelectedPatientId(app.patientId);
        if (callingState?.appointmentId === appointmentId) {
            clearTimeout(callingState.timerId);
            setCallingState(null);
            setCurrentlyCalledPatientId(null);
        }
        try {
            await updateAppointmentStatus(appointmentId, 'In Progress');
            navigate(View.DIAGNOSIS_FORM);
        } catch (error) {
            showToast('Failed to update status.', 'error');
        }
    } else {
        showToast(t.appointmentNotFound, "error");
    }
  };

  const handleGeneratePrescription = (appointmentId: string) => {
    const app = appointments.find(a => a.id === appointmentId);
    if (app) {
        setSelectedAppointmentId(appointmentId);
        setSelectedPatientId(app.patientId);
        navigate(View.PRESCRIPTION_GENERATOR);
    } else {
        showToast(t.appointmentNotFound, "error");
    }
  };
  
  const handleEditPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    navigate(View.PATIENT_EDIT);
  };

  const handleUpdatePatientWrapper = (updatedPatient: Patient) => {
    const originalPatient = patients.find(p => p.id === updatedPatient.id);
    if (!originalPatient) {
        showToast(t.patientDataNotFound, "error");
        return;
    }

    const contactInfoChanged = originalPatient.mobile !== updatedPatient.mobile || originalPatient.emergencyContact !== updatedPatient.emergencyContact;

    const performUpdate = async () => {
        try {
            await updatePatient(updatedPatient);
            showToast(t.patientInfoUpdated, 'success');
            navigate(View.PATIENT_MANAGEMENT);
        } catch (error) {
            showToast('Failed to update patient.', 'error');
        }
    };

    if (contactInfoChanged) {
        openConfirmationModal(
            t.confirmContactChange,
            <>
                <p>{t.confirmContactChangeDesc(originalPatient.name)}</p>
                <ul className="list-disc list-inside my-2 text-left text-sm bg-[--bg-soft] p-2 rounded-md">
                    {originalPatient.mobile !== updatedPatient.mobile && <li>{t.mobile}: <span className="line-through">{originalPatient.mobile}</span> &rarr; <span className="font-bold">{updatedPatient.mobile}</span></li>}
                    {originalPatient.emergencyContact !== updatedPatient.emergencyContact && <li>{t.emergencyContact}: <span className="line-through">{originalPatient.emergencyContact}</span> &rarr; <span className="font-bold">{updatedPatient.emergencyContact}</span></li>}
                </ul>
                <p>{t.confirmContactChangePrompt}</p>
            </>,
            performUpdate,
            t.confirmContactChangeBtn,
            'warning'
        );
    } else {
        performUpdate();
    }
  };

    const handlePatientCheckIn = (appointmentId: string) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (!appointment) {
            showToast(t.checkInFailedAppointmentNotFound, "error");
            return;
        }

        if (appointment.status === 'Checked-in' || appointment.status === 'Completed') {
            showToast(t.alreadyCheckedIn(appointment.patientName, appointment.serialNumber), 'error');
            return;
        }

        openConfirmationModal(
            t.confirmCheckIn,
            <>{t.confirmCheckInDesc(appointment.patientName)}</>,
            async () => {
                try {
                    await updateAppointmentStatus(appointmentId, 'Checked-in');
                    // The backend should assign the serial number. After the context refetches/updates, it will appear.
                    showToast(`${appointment.patientName} has been checked in.`, 'success');
                } catch (error) {
                    showToast('Check-in failed.', 'error');
                }
            },
            t.confirmCheckInBtn,
            'warning'
        );
    };

    const handleSpecialCheckIn = (patientId: string) => {
        const patient = patients.find(p => p.id === patientId);
        if (!patient) {
            showToast(t.specialCheckInFailedPatientNotFound, "error");
            return;
        }
    
        openConfirmationModal(
            t.confirmSpecialCheckIn,
            <>{t.confirmSpecialCheckInDesc(patient.name)}</>,
            async () => {
                const newAppointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'> = {
                    patientId: patient.id,
                    date: new Date(),
                    slot: 0,
                    time: `Walk-in (${new Date().toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US')})`,
                    status: 'Checked-in',
                    paymentStatus: 'Pending',
                    consultationFee: 500, // Standard fee, backend might override
                    treatmentStatus: 'Not Required',
                };
                try {
                    await addAppointment(newAppointmentData);
                    showToast(`${patient.name} has been checked in via special approval.`, 'success');
                } catch (error) {
                    showToast('Special check-in failed.', 'error');
                }
            },
            t.confirmCheckInBtn,
            'warning'
        );
    };

    const handleAppointmentStatusChange = (appointmentId: string, newStatus: Appointment['status']) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (!appointment) {
            showToast(t.statusUpdateFailed, "error");
            return;
        }

        if (newStatus === 'Checked-in') {
            handlePatientCheckIn(appointmentId);
            return;
        }

        const statusTranslations: { [key in Appointment['status']]: string } = {
            'Pending': t.statusPending, 'Confirmed': t.statusConfirmed, 'Verified': t.statusVerified,
            'Checked-in': t.statusCheckedIn, 'Completed': t.statusCompleted, 'Cancelled': t.statusCancelled,
            'In Progress': t.statusInProgress
        };
        const translatedStatus = statusTranslations[newStatus] || newStatus;
        
        let message: React.ReactNode;
        let onConfirmAction: () => void;
        let title = t.confirmStatusChangeTitle;
        let confirmText = t.confirmStatusChangeBtn;
        let variant: 'danger' | 'warning' = 'warning';

        if (newStatus === 'Cancelled') {
            setCancellationReasonInput(''); // Reset state
            title = t.confirmCancellationTitle;
            confirmText = t.confirmCancellationBtn;
            variant = 'danger';
            
            message = (
                <div className="space-y-3 text-left">
                    <p>{t.confirmCancellationDesc(appointment.patientName)}</p>
                    <div>
                        <label htmlFor="cancellationReason" className="label-class text-sm !mb-1">{t.cancellationReasonLabel}</label>
                        <textarea
                            id="cancellationReason"
                            rows={2}
                            className="input-class w-full"
                            placeholder={t.cancellationReasonPlaceholder}
                            onChange={(e) => setCancellationReasonInput(e.target.value)}
                            autoFocus
                        />
                    </div>
                    <p className="text-xs text-[--text-muted]">{t.actionCannotBeUndone}</p>
                </div>
            );

            onConfirmAction = async () => {
                const reason = cancellationReasonInput.trim();
                if (!reason) {
                    showToast(t.cancellationReasonRequired, 'error');
                    return; 
                }
                try {
                    await updateAppointmentStatus(appointmentId, 'Cancelled', reason);
                    showToast(t.appointmentCancelledSuccess, 'success');
                    setIsConfirmationModalOpen(false);
                } catch (error) {
                    showToast('Failed to cancel appointment.', 'error');
                }
            };

        } else {
            message = <>{t.confirmStatusChangeDesc(translatedStatus)}</>;
            onConfirmAction = async () => {
                try {
                    await updateAppointmentStatus(appointmentId, newStatus);
                    showToast(t.statusUpdateSuccess(translatedStatus), 'success');
                    setIsConfirmationModalOpen(false);
                } catch (error) {
                    showToast('Failed to update status.', 'error');
                }
            };
        }
        
        openConfirmationModal(
            title, 
            message,
            onConfirmAction,
            confirmText,
            variant
        );
    };

    const handleAcceptPayment = (appointmentId: string) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (!appointment) {
            showToast(t.paymentFailedAppointmentNotFound, "error");
            return;
        }
        const totalFee = (appointment.consultationFee || 0) + (appointment.treatmentFee || 0);

        openConfirmationModal(
            t.confirmPaymentTitle,
            <>{t.confirmPaymentDesc(appointment.patientName, totalFee.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US'))}</>,
            async () => {
                let respondedToCall = false;
                if (callingState && callingState.appointmentId === appointmentId) {
                    clearTimeout(callingState.timerId);
                    setCallingState(null);
                    setCurrentlyCalledPatientId(null);
                    respondedToCall = true;
                }
                
                const updatedAppointment = { ...appointment, paymentStatus: 'Paid' as const, amountPaid: totalFee };
                if (respondedToCall) {
                    updatedAppointment.callCount = 0;
                }
                
                try {
                    await updateAppointment(updatedAppointment);
                    showToast(respondedToCall ? t.paymentAfterCallSuccess(appointment.patientName) : t.paymentSuccess, 'success');
                } catch (error) {
                    showToast('Failed to accept payment.', 'error');
                }
            },
            t.confirmPaymentBtn,
            'warning'
        );
    };


    const handleBookAppointmentWrapper = async (newAppointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>): Promise<Appointment | undefined> => {
        const patient = patients.find(p => p.id === newAppointmentData.patientId);
        if (!patient) {
            showToast(t.patientNotFound, 'error');
            return;
        }
        
        if (patient.missedAppointmentCount && patient.missedAppointmentCount > 0 && !newAppointmentData.reasonForRebooking) {
             showToast(t.reasonForRebookingRequired, 'error');
            return;
        }

        const consultationFee = 500 + (newAppointmentData.additionalMembers?.length || 0) * 500;
        const apiPayload = {
            ...newAppointmentData,
            paymentStatus: 'Pending' as const,
            consultationFee,
            treatmentStatus: 'Not Required' as const,
        };
        
        try {
            const newAppointment = await addAppointment(apiPayload);
            showToast('Your appointment confirmation email has been sent.', 'success');
            
            // Simulate role-based push notifications
            if (announcementSettings.pushNotificationRoles && announcementSettings.pushNotificationRoles.length > 0) {
                setTimeout(() => { // Small delay to avoid toast overlap
                    announcementSettings.pushNotificationRoles.forEach(role => {
                        showToast(`Simulated push notification sent to '${role}' role.`, 'success');
                    });
                }, 1000);
            }
            
            return newAppointment;
        } catch (error) {
            showToast('Failed to book appointment.', 'error');
            return undefined;
        }
    };

  const handleUpdateAppointmentNotes = async (appointmentId: string, newNotes: string) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (!appointment) return;
        try {
            await updateAppointment({ ...appointment, notes: newNotes });
            showToast(t.notesSavedSuccess, 'success');
        } catch (error) {
            showToast('Failed to save notes.', 'error');
        }
    };

    const handleAddNewPatient = () => {
        navigate(View.PATIENT_REGISTRATION);
    };
    
    const handleAddPatientWrapper = async (patientData: Omit<Patient, 'id'>) => {
        try {
            await addPatient(patientData);
            showToast(t.registrationSuccess, 'success');
            navigate(View.PATIENT_MANAGEMENT);
        } catch (error) {
            showToast('Failed to register patient.', 'error');
            console.error(error);
        }
    };

    const handleRequestPrintToken = (appointmentId: string) => {
        setAppointmentToPrintId(appointmentId);
    };

    const handleUpdateAttendeeStatus = async (appointmentId: string, memberId: string, newStatus: AdditionalMember['status']) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        const member = appointment?.additionalMembers?.find(m => m.id === memberId);
        if (!appointment || !member) {
            showToast(t.attendeeUpdateFailed, "error");
            return;
        }
        
        const actionText = newStatus === 'Approved' ? t.approve : t.reject;
        const message = newStatus === 'Approved'
            ? <>{t.confirmApproveAttendee(member.name)}</>
            : <>{t.confirmRejectAttendee(member.name)}</>;

        openConfirmationModal(
            t.confirmAttendeeStatusChange,
            message,
            async () => {
                if (!appointment.additionalMembers) return;
                const updatedMembers = appointment.additionalMembers.map(m => 
                    m.id === memberId ? { ...m, status: newStatus } : m
                );
                const approvedCount = updatedMembers.filter(m => m.status === 'Approved').length;
                const newFee = 500 * (1 + approvedCount);
                
                try {
                    await updateAppointment({ ...appointment, additionalMembers: updatedMembers, consultationFee: newFee });
                    showToast(t.attendeeStatusUpdated, 'success');
                } catch (error) {
                    showToast('Failed to update member status.', 'error');
                }
            },
            t.confirmAttendeeStatusBtn(actionText),
            newStatus === 'Rejected' ? 'danger' : 'warning'
        );
    };
    
    const handleSaveDiagnosis = (data: {
        appointmentId: string;
        chiefComplaints: string;
        diagnosis: string;
        instructions: string[];
        treatmentStatus: Appointment['treatmentStatus'];
        treatmentFee?: number;
        amountPaidToday?: number;
    }) => {
        const actionText = data.treatmentStatus === 'Completed' ? t.completed : t.incomplete;
        openConfirmationModal(
            t.confirmDiagnosisSaveTitle,
            <>{t.confirmDiagnosisSaveDesc(actionText)}</>,
            async () => {
                const app = appointments.find(a => a.id === data.appointmentId);
                if (!app) return;
                
                const existingPaidAmount = app.amountPaid || 0;
                const newPaidAmount = existingPaidAmount + (data.amountPaidToday || 0);
                const totalFee = (app.consultationFee || 0) + (data.treatmentFee || 0);
                const paymentStatus = newPaidAmount >= totalFee ? 'Paid' as const : newPaidAmount > 0 ? 'Partial' as const : 'Pending' as const;

                const updatedAppointment: Appointment = {
                    ...app,
                    chiefComplaints: data.chiefComplaints,
                    diagnosis: data.diagnosis,
                    practitionerInstructions: data.instructions,
                    treatmentStatus: data.treatmentStatus,
                    treatmentFee: data.treatmentFee,
                    amountPaid: newPaidAmount,
                    paymentStatus: paymentStatus,
                    status: data.treatmentStatus === 'Completed' ? 'Completed' : app.status,
                };
                
                try {
                    await updateAppointment(updatedAppointment);
                    navigate(View.PRACTITIONER_DASHBOARD);
                    showToast(t.diagnosisSavedSuccess, 'success');
                } catch (error) {
                    showToast('Failed to save diagnosis.', 'error');
                }
            },
            t.confirmDiagnosisSaveBtn,
            'warning'
        );
    };

    const handleSavePrescription = async (updatedAppointment: Appointment) => {
        try {
            await updateAppointment(updatedAppointment);
            navigate(View.PRACTITIONER_DASHBOARD);
            showToast(t.prescriptionSavedSuccess, 'success');
        } catch (error) {
            showToast('Failed to save prescription.', 'error');
        }
    }

    const handlePatientNoShow = async (appointmentId: string, callCount: 1 | 2) => {
        if (callCount === 1) {
            // This is the first miss, so call again
            showToast(t.patientNoShowFirst, 'warning');
            handleCallNextPatient(appointmentId); // Call the same patient again
        } else {
            // This is the second miss
            showToast(t.patientNoShowSecond, 'error');
            const app = appointments.find(a => a.id === appointmentId);
            if (app) {
                try {
                    await updateAppointment({ ...app, missedTurn: true, callCount: 0 });
                } catch (e) {
                    showToast('Failed to update patient status.', 'error');
                }
            }
        }
        setCallingState(null);
        setCurrentlyCalledPatientId(null);
    };
    
    const handleCallNextPatient = async (specificAppointmentId?: string) => {
        if (callingState) {
            showToast(t.callInProgressWarning(appointments.find(a => a.id === callingState.appointmentId)?.patientName), 'warning');
            return;
        }
    
        const todayStr = new Date().toDateString();
        const queue = appointments
            .filter(a => new Date(a.date).toDateString() === todayStr && a.status === 'Checked-in' && !a.missedTurn)
            .sort((a, b) => (a.serialNumber ?? Infinity) - (b.serialNumber ?? Infinity));
    
        let nextPatientAppointment = specificAppointmentId ? appointments.find(a => a.id === specificAppointmentId) : queue[0];
        
        if (nextPatientAppointment) {
            const patient = patients.find(p => p.id === nextPatientAppointment!.patientId);
            if (!patient) {
                showToast(t.dataMismatchError, "error");
                return;
            }
            
            const newCallCount = (nextPatientAppointment.callCount === 1 ? 2 : 1) as 1 | 2;
            showToast(t.callingPatient(patient.name, nextPatientAppointment.serialNumber, newCallCount), 'success');
            
            try {
                await updateAppointment({ ...nextPatientAppointment, callCount: newCallCount });
            } catch (error) {
                showToast('Failed to update call count.', 'error');
                return;
            }
            
            setCurrentlyCalledPatientId(nextPatientAppointment.patientId);
    
            if (nextPatientAppointment.serialNumber && announcementSettings.enableVoice) {
                if ('speechSynthesis' in window) {
                    const template = announcementSettings.callPatientVoiceTemplate || 'সিরিয়াল নাম্বার {{serial_number}}';
                    const announcementText = template
                        .replace('{{serial_number}}', nextPatientAppointment.serialNumber.toLocaleString('bn-BD'))
                        .replace('{{patient_name}}', patient.name);
                    playTTSAnnouncement(announcementText, language === 'bn' ? 'bn-BD' : 'en-US');
                } else if (announcementSettings.callNextVoiceUrl) {
                    setAudioToPlay(announcementSettings.callNextVoiceUrl);
                }
            }
    
            const timerId = setTimeout(() => handlePatientNoShow(nextPatientAppointment!.id, newCallCount), 180000);
            setCallingState({ appointmentId: nextPatientAppointment.id, timerId, callCount: newCallCount });
    
        } else {
            showToast(t.noPatientsInQueue, 'error');
        }
    };
    
    const handleEndOfDayProcessing = () => {
        openConfirmationModal(
            t.endOfDayTitle,
            <>{t.endOfDayDesc}</>,
            () => {
                // This would be a single API call in a real app, e.g., api.endOfDay()
                // Simulating it on the client for now.
                const todayStr = new Date().toDateString();
                const updates = appointments.reduce((acc, app) => {
                    if (app.missedTurn && new Date(app.date).toDateString() === todayStr) {
                        acc.push(updateAppointmentStatus(app.id, 'Cancelled', 'No-show'));
                    }
                    return acc;
                }, [] as Promise<any>[]);
                
                Promise.all(updates)
                    .then(() => showToast(t.endOfDaySuccess, 'success'))
                    .catch(() => showToast('End of day processing failed.', 'error'));
            },
            t.endOfDayBtn,
            'danger'
        );
    };

    const handleGeneralAnnouncement = (type: 'prayer' | 'break') => {
        const message = type === 'prayer' ? t.prayerBreak : t.generalBreak;
        showToast(message, 'success');
        
        if (announcementSettings.enableVoice) {
            if (type === 'prayer' && announcementSettings.prayerBreakVoiceUrl) {
                setAudioToPlay(announcementSettings.prayerBreakVoiceUrl);
            } else if (type === 'break' && announcementSettings.generalBreakVoiceUrl) {
                setAudioToPlay(announcementSettings.generalBreakVoiceUrl);
            }
        }
    };

  if (loading) {
      return (
          <div className="flex h-screen w-screen items-center justify-center bg-[--bg-default]">
              <div className="flex flex-col items-center">
                  <IconSpinner className="w-12 h-12 text-[--color-primary]" />
                  <p className="mt-4 text-lg text-[--text-muted]">{t.appDataLoading}</p>
              </div>
          </div>
      );
  }

  if (error) {
      return (
          <div className="flex h-screen w-screen items-center justify-center bg-[--bg-default] p-4">
              <div className="w-full max-w-2xl p-8 bg-[--bg-card] rounded-lg shadow-lg border border-[--color-danger-strong]/20 text-center">
                  <IconAlertTriangle className="w-16 h-16 text-[--color-danger-strong] mx-auto mb-4" />
                  <h1 className="text-2xl font-bold text-[--text-heading]">{t.appError}</h1>
                  <p className="mt-2 text-[--text-default]">{t.appErrorBody}</p>
                  <div className="mt-4 p-4 bg-[--bg-soft] rounded-md text-left">
                      <p className="text-sm font-semibold text-[--text-heading]">{t.errorDetails}</p>
                      <pre className="mt-2 text-xs text-[--text-muted] whitespace-pre-wrap font-mono">{error}</pre>
                  </div>
                  <p className="mt-6 text-sm text-[--text-muted]">{t.appErrorInstructions}</p>
              </div>
          </div>
      );
  }

  const renderView = () => {
    switch (currentView) {
      case View.PATIENT_REGISTRATION:
        return <PatientRegistration navigate={navigate} showToast={showToast} onAddPatient={handleAddPatientWrapper} />;
      case View.PATIENT_DASHBOARD:
        const patientForDashboard = patients.find(p => p.id === 'P00123'); // Using a mock patient
        if (!patientForDashboard) return <div>{t.loading}</div>
        return <PatientDashboard appointments={appointments.filter(a => a.patientId === patientForDashboard.id)} patient={patientForDashboard} currentlyCalledPatientId={currentlyCalledPatientId} />;
      case View.EDUCATIONAL_CONTENT:
        return <EducationalContent articles={articles} />;
      case View.ADMIN_DASHBOARD:
        return <AdminDashboard 
                    appointments={appointments} 
                    patients={patients}
                    onSelectPatient={handleSelectPatient} 
                    onCheckInPatient={handlePatientCheckIn} 
                    onPrintToken={handleRequestPrintToken} 
                    onVerifyAppointment={(appointmentId) => handleAppointmentStatusChange(appointmentId, 'Verified')}
                    onCallNextPatient={() => handleCallNextPatient()}
                    onEndOfDay={handleEndOfDayProcessing}
                    currentlyCalledPatientId={currentlyCalledPatientId}
                />;
      case View.RECEPTION_DASHBOARD:
        return <ReceptionDashboard 
                    appointments={appointments} 
                    patients={patients}
                    onSelectPatient={handleSelectPatient} 
                    onCheckInPatient={handlePatientCheckIn} 
                    onPrintToken={handleRequestPrintToken}
                    onVerifyAppointment={(appointmentId) => handleAppointmentStatusChange(appointmentId, 'Verified')}
                    tasks={tasks.filter(t => t.role === UserRole.RECEPTIONIST)}
                    onAddTask={(text) => addTask(text, UserRole.RECEPTIONIST)}
                    onToggleTask={toggleTask}
                    onReorderTasks={reorderTasks}
                    onCallNextPatient={() => handleCallNextPatient()}
                    onEndOfDay={handleEndOfDayProcessing}
                    currentlyCalledPatientId={currentlyCalledPatientId}
                    showToast={showToast}
                 />;
      case View.PRACTITIONER_DASHBOARD:
        return <PractitionerDashboard 
                    appointments={appointments} 
                    practitioners={practitioners} 
                    onStartDiagnosis={handleStartDiagnosis} 
                    onSelectPractitioner={handleSelectPractitioner} 
                    onGeneratePrescription={handleGeneratePrescription}
                    tasks={tasks.filter(t => t.role === UserRole.PRACTITIONER)}
                    onAddTask={(text) => addTask(text, UserRole.PRACTITIONER)}
                    onToggleTask={toggleTask}
                    onReorderTasks={reorderTasks}
                />;
      case View.APPOINTMENT_BOOKING:
        return <AppointmentBooking onBookAppointment={handleBookAppointmentWrapper} patientId={'P00125'} patients={patients} navigate={navigate} termsAndConditions={agreementSettings.termsAndConditions} showToast={showToast} chiefComplaintsList={chiefComplaintsList} />;
      case View.APPOINTMENTS:
        return <Appointments appointments={appointments} onSelectPatient={handleSelectPatient} onUpdateAppointmentStatus={handleAppointmentStatusChange} onUpdateAppointmentNotes={handleUpdateAppointmentNotes} onUpdateAttendeeStatus={handleUpdateAttendeeStatus} />;
      case View.CHECKIN_VERIFICATION:
          return <CheckInVerification 
              appointments={appointments} 
              onSelectPatient={handleSelectPatient} 
              onCheckIn={handlePatientCheckIn} 
              onVerify={(appointmentId) => handleAppointmentStatusChange(appointmentId, 'Verified')}
          />;
      case View.PATIENT_DETAILS: {
        if (!selectedPatientId) {
            showToast(t.selectPatientFirst, "error");
            navigate(View.PATIENT_MANAGEMENT);
            return null;
        }
        const patient = patients.find(p => p.id === selectedPatientId);
        if (!patient) {
            showToast(t.patientNotFound, "error");
            navigate(View.PATIENT_MANAGEMENT);
            return null;
        }
        return <PatientDetails patientId={selectedPatientId} patients={patients} appointments={appointments} navigate={navigate} />;
      }
      case View.PATIENT_MANAGEMENT:
        return <PatientManagement patients={patients} appointments={appointments} onSelectPatient={handleSelectPatient} onUpdateAppointmentStatus={handleAppointmentStatusChange} onAddNewPatient={handleAddNewPatient} onEditPatient={handleEditPatient} onSpecialCheckIn={handleSpecialCheckIn} showToast={showToast} />;
      case View.FINANCE:
        return <Finance appointments={appointments} onAcceptPayment={handleAcceptPayment} />;
      case View.INVENTORY:
        return <Inventory inventoryItems={inventory} />;
      case View.REPORTS:
        return <Reports appointments={appointments} patients={patients} inventoryItems={inventory} />;
      case View.SYSTEM_SETTINGS:
        return <SystemSettings 
            tokenSettings={tokenSettings} onUpdateTokenSettings={setTokenSettings} 
            brandingSettings={brandingSettings} onUpdateBrandingSettings={setBrandingSettings}
            practitionerInstructions={practitionerInstructions} onUpdateInstructions={setPractitionerInstructions} 
            chiefComplaintsList={chiefComplaintsList} onUpdateChiefComplaints={setChiefComplaintsList}
            diagnosesList={diagnosesList} onUpdateDiagnoses={setDiagnosesList}
            agreementSettings={agreementSettings} onUpdateAgreementSettings={setAgreementSettings}
            users={users}
            onAddUser={addUser}
            onUpdateUser={updateUser}
            onDeleteUser={deleteUser}
            onResetPassword={resetUserPassword}
            announcementSettings={announcementSettings}
            onUpdateAnnouncementSettings={setAnnouncementSettings}
            onGeneralAnnouncement={handleGeneralAnnouncement}
            articles={articles}
            onAddArticle={addArticle}
            showToast={showToast}
            rolePermissions={rolePermissions} onUpdateRolePermissions={updateRolePermissions}
        />;
      case View.AUDIT_LOG:
        return <AuditLog logs={auditLogs} />;
      case View.DIAGNOSIS_FORM: {
        const currentAppointment = appointments.find(a => a.id === selectedAppointmentId);
        const currentPatient = currentAppointment ? patients.find(p => p.id === currentAppointment.patientId) : undefined;
        if (!currentAppointment || !currentPatient) {
            showToast(t.diagnosisStartError, "error");
            navigate(View.PRACTITIONER_DASHBOARD);
            return null;
        }
        return <DiagnosisForm 
                    appointment={currentAppointment} 
                    patient={currentPatient} 
                    instructionsList={practitionerInstructions} 
                    chiefComplaintsList={chiefComplaintsList}
                    diagnosesList={diagnosesList}
                    onSave={handleSaveDiagnosis} 
                    navigate={navigate} 
                />;
      }
      case View.PRESCRIPTION_GENERATOR: {
        const appointment = appointments.find(a => a.id === selectedAppointmentId);
        const patient = appointment ? patients.find(p => p.id === appointment.patientId) : undefined;
        const practitioner = appointment
            ? (practitioners.find(p => p.id === appointment.practitionerId) || practitioners[0])
            : practitioners[0];

        if (!appointment || !patient || !practitioner) {
            showToast(t.prescriptionStartError, "error");
            navigate(View.PRACTITIONER_DASHBOARD);
            return null;
        }
        
        return <PrescriptionGenerator appointment={appointment} patient={patient} practitioner={practitioner} onSave={handleSavePrescription} navigate={navigate} showToast={showToast} />;
      }
      case View.PATIENT_EDIT: {
        const patientToEdit = patients.find(p => p.id === selectedPatientId);
        if (!patientToEdit) {
            showToast(t.patientEditError, "error");
            navigate(View.PATIENT_MANAGEMENT);
            return null;
        }
        return <PatientEdit patient={patientToEdit} onUpdatePatient={handleUpdatePatientWrapper} navigate={navigate} />;
      }
      case View.PROFILE: {
        if (!userRole) {
            navigate(View.LOGIN);
            return null;
        }

        if (userRole === UserRole.PATIENT) {
            const patientToEdit = patients.find(p => p.id === 'P00123'); // Mock logged-in patient
            if (!patientToEdit) {
                showToast(t.patientEditError, "error");
                navigate(View.PATIENT_DASHBOARD);
                return null;
            }
            return <PatientEdit patient={patientToEdit} onUpdatePatient={handleUpdatePatientWrapper} navigate={navigate} />;
        }
        
        if (userRole === UserRole.PRACTITIONER) {
            const practitionerToEdit = practitioners.find(p => p.id === 'PR001'); // Mock logged-in practitioner
            if (!practitionerToEdit) {
                 showToast(t.practitionerNotFound, "error");
                 navigate(View.PRACTITIONER_DASHBOARD);
                 return null;
            }
            return <PractitionerProfileEdit practitioner={practitionerToEdit} onUpdatePractitioner={updatePractitioner} navigate={navigate} />;
        }

        // For all other staff roles (Admin, Receptionist, etc.)
        const userToEdit = users.find(u => u.role === userRole);
        if (!userToEdit) {
            showToast(t.userNotFound, 'error');
            navigate(View.LOGIN);
            return null;
        }
        return <UserProfileEdit user={userToEdit} onUpdateUser={updateUser} navigate={navigate} />;
      }
      default:
        return (
          <div className="min-h-screen bg-[--bg-default] flex flex-col items-center justify-center p-4">
              <div className="w-full max-w-5xl mx-auto">
                  <div className="text-center mb-12">
                      {brandingSettings.loginLogoUrl && <img src={brandingSettings.loginLogoUrl} alt="Center Logo" className="mx-auto h-24 w-auto mb-4 object-contain" />}
                      <h1 className="text-4xl sm:text-5xl font-extrabold text-[--text-heading]">{t.welcomeToShifaERP}</h1>
                      <p className="mt-4 text-lg text-[--text-default]">{t.pleaseSelectRole}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      <RoleCard role={UserRole.PATIENT} title={t.rolePatient} description={t.rolePatientDesc} icon={IconUser} colorClass="from-primary-500 to-sky-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.RECEPTIONIST} title={t.roleReceptionist} description={t.roleReceptionistDesc} icon={IconBriefcase} colorClass="from-violet-500 to-purple-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.PRACTITIONER} title={t.rolePractitioner} description={t.rolePractitionerDesc} icon={IconStethoscope} colorClass="from-emerald-500 to-green-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.ACCOUNTANT} title={t.roleAccountant} description={t.roleAccountantDesc} icon={IconCalculator} colorClass="from-amber-500 to-orange-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.ASSISTANT} title={t.roleAssistant} description={t.roleAssistantDesc} icon={IconClipboardList} colorClass="from-slate-500 to-slate-600" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.ADMIN} title={t.roleAdmin} description={t.roleAdminDesc} icon={IconShield} colorClass="from-rose-500 to-red-600" onClick={handleRoleSelect} enterText={t.enter} />
                  </div>
              </div>
          </div>
        );
    }
  };

  const appointmentToPrint = appointmentToPrintId ? appointments.find(a => a.id === appointmentToPrintId) : null;
  const patientForToken = appointmentToPrint ? patients.find(p => p.id === appointmentToPrint.patientId) : null;

  const renderApp = (content: React.ReactNode) => (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
       <ConfirmationModal
          isOpen={isConfirmationModalOpen}
          onClose={() => setIsConfirmationModalOpen(false)}
          onConfirm={() => {
              if (modalContent?.onConfirm) {
                  modalContent.onConfirm();
              }
          }}
          title={modalContent?.title || ''}
          message={modalContent?.message || ''}
          confirmText={modalContent?.confirmText || 'Confirm'}
          cancelText={t.goBack}
          variant={modalContent?.variant}
      />
      {audioToPlay && (
          <audio 
            src={audioToPlay} 
            autoPlay 
            onEnded={() => setAudioToPlay(null)}
            onError={(e) => {
                console.error("Error playing audio:", e);
                setAudioToPlay(null);
            }}
          />
      )}
      {content}
    </>
  );
  
  if (appointmentToPrint && patientForToken) {
    return renderApp(<PrintToken appointment={appointmentToPrint} patient={patientForToken} settings={tokenSettings} onClose={() => setAppointmentToPrintId(null)} showToast={showToast} />);
  }

  if (!userRole) {
    return renderApp(
       <div className="min-h-screen bg-[--bg-default] flex flex-col items-center justify-center p-4">
            <div className="absolute top-4 right-4 flex items-center space-x-2">
                <button 
                  onClick={toggleLanguage} 
                  className="p-3 rounded-full text-[--text-muted] bg-[--bg-card]/50 hover:bg-[--bg-soft] transition-colors font-semibold"
                  aria-label="Toggle language"
                >
                    {language === 'bn' ? 'EN' : 'বাংলা'}
                </button>
                <button 
                  onClick={toggleTextSize} 
                  className="p-3 rounded-full text-[--text-muted] bg-[--bg-card]/50 hover:bg-[--bg-soft] transition-colors"
                  title={textSize === 'normal' ? t.fontLarge : t.fontNormal}
                  aria-label="Toggle text size"
                >
                    <IconFontSize className="w-6 h-6" />
                </button>
                <button 
                  onClick={toggleTheme} 
                  className="p-3 rounded-full text-[--text-muted] bg-[--bg-card]/50 hover:bg-[--bg-soft] transition-colors"
                  aria-label="Toggle theme"
                  title={theme === 'light' ? t.darkTheme : t.lightTheme}
                >
                    {theme === 'light' ? <IconMoon className="w-6 h-6" /> : <IconSun className="w-6 h-6" />}
                </button>
            </div>
            <div className="w-full max-w-5xl mx-auto">
                <div className="text-center mb-12">
                    {brandingSettings.loginLogoUrl && <img src={brandingSettings.loginLogoUrl} alt="Center Logo" className="mx-auto h-24 w-auto mb-4 object-contain" />}
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-[--text-heading]">{t.welcomeToShifaERP}</h1>
                    <p className="mt-4 text-lg text-[--text-default]">{t.pleaseSelectRole}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                     <RoleCard role={UserRole.PATIENT} title={t.rolePatient} description={t.rolePatientDesc} icon={IconUser} colorClass="from-primary-500 to-sky-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.RECEPTIONIST} title={t.roleReceptionist} description={t.roleReceptionistDesc} icon={IconBriefcase} colorClass="from-violet-500 to-purple-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.PRACTITIONER} title={t.rolePractitioner} description={t.rolePractitionerDesc} icon={IconStethoscope} colorClass="from-emerald-500 to-green-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.ACCOUNTANT} title={t.roleAccountant} description={t.roleAccountantDesc} icon={IconCalculator} colorClass="from-amber-500 to-orange-500" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.ASSISTANT} title={t.roleAssistant} description={t.roleAssistantDesc} icon={IconClipboardList} colorClass="from-slate-500 to-slate-600" onClick={handleRoleSelect} enterText={t.enter} />
                      <RoleCard role={UserRole.ADMIN} title={t.roleAdmin} description={t.roleAdminDesc} icon={IconShield} colorClass="from-rose-500 to-red-600" onClick={handleRoleSelect} enterText={t.enter} />
                </div>
            </div>
            <SecurityTip />
        </div>
    );
  }
  
  return renderApp(
    <div className="flex h-screen bg-[--bg-default] text-[--text-default]">
      <Sidebar navigate={navigate} userRole={userRole} softwareLogoUrl={brandingSettings.softwareLogoUrl} />
      <div className="flex-1 flex flex-col overflow-hidden md:ml-64">
        <Topbar toggleTheme={toggleTheme} theme={theme} handleLogout={handleLogout} toggleTextSize={toggleTextSize} textSize={textSize} onProfileClick={handleProfileClick}/>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[--bg-default] p-4 sm:p-6 pb-28 md:pb-6 animate-fade-in-up" key={currentView}>
          {renderView()}
        </main>
      </div>
       <BottomNavBar 
            navigate={navigate} 
            userRole={userRole} 
            currentView={currentView} 
            handleLogout={handleLogout} 
            toggleTheme={toggleTheme} 
            theme={theme} 
            toggleTextSize={toggleTextSize}
            textSize={textSize}
            onSelectPractitioner={handleSelectPractitioner}
        />
    </div>
  );
};

export default App;