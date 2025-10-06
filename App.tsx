import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, useParams } from 'react-router-dom';
import { UserRole, Patient, Appointment, AdditionalMember, User, Task } from './types';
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
import Toast from './components/Toast';
import BottomNavBar from './components/BottomNavBar';
import ConfirmationModal from './components/ConfirmationModal';
import EducationalContent from './pages/EducationalContent';
import { useAppContext } from './context/AppContext';
import { useToast } from './hooks/useToast';
import { useConfirmationModal } from './hooks/useConfirmationModal';
import { usePatientCaller } from './hooks/usePatientCaller';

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

const RoleSelectionScreen: React.FC<{ onSelect: (role: UserRole) => void; brandingSettings: any; t: any; }> = ({ onSelect, brandingSettings, t }) => (
    <div className="w-full max-w-5xl mx-auto">
        <div className="text-center mb-12">
            {brandingSettings.loginLogoUrl && <img src={brandingSettings.loginLogoUrl} alt="Center Logo" className="mx-auto h-24 w-auto mb-4 object-contain" />}
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[--text-heading]">{t.welcomeToShifaERP}</h1>
            <p className="mt-4 text-lg text-[--text-default]">{t.pleaseSelectRole}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <RoleCard role={UserRole.PATIENT} title={t.rolePatient} description={t.rolePatientDesc} icon={IconUser} colorClass="from-primary-500 to-sky-500" onClick={onSelect} enterText={t.enter} />
            <RoleCard role={UserRole.RECEPTIONIST} title={t.roleReceptionist} description={t.roleReceptionistDesc} icon={IconBriefcase} colorClass="from-violet-500 to-purple-500" onClick={onSelect} enterText={t.enter} />
            <RoleCard role={UserRole.PRACTITIONER} title={t.rolePractitioner} description={t.rolePractitionerDesc} icon={IconStethoscope} colorClass="from-emerald-500 to-green-500" onClick={onSelect} enterText={t.enter} />
            <RoleCard role={UserRole.ACCOUNTANT} title={t.roleAccountant} description={t.roleAccountantDesc} icon={IconCalculator} colorClass="from-amber-500 to-orange-500" onClick={onSelect} enterText={t.enter} />
            <RoleCard role={UserRole.ASSISTANT} title={t.roleAssistant} description={t.roleAssistantDesc} icon={IconClipboardList} colorClass="from-slate-500 to-slate-600" onClick={onSelect} enterText={t.enter} />
            <RoleCard role={UserRole.ADMIN} title={t.roleAdmin} description={t.roleAdminDesc} icon={IconShield} colorClass="from-rose-500 to-red-600" onClick={onSelect} enterText={t.enter} />
        </div>
    </div>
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

  const navigate = useNavigate();
  const location = useLocation();

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [textSize, setTextSize] = useState(localStorage.getItem('textSize') || 'normal');
  const [appointmentToPrintId, setAppointmentToPrintId] = useState<string | null>(null);
  const [cancellationReasonInput, setCancellationReasonInput] = useState('');
  
  const { showToast, toastProps } = useToast();
  const { openConfirmationModal, closeConfirmationModal, modalProps } = useConfirmationModal();
  const { currentlyCalledPatientId, handleCallNextPatient, stopCall, AudioPlayer } = usePatientCaller(showToast);
  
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
  
  const getDashboardPath = (role: UserRole) => {
      switch (role) {
          case UserRole.PATIENT: return '/patient-dashboard';
          case UserRole.RECEPTIONIST:
          case UserRole.ASSISTANT: return '/reception-dashboard';
          case UserRole.PRACTITIONER: return '/practitioner-dashboard';
          case UserRole.ADMIN: return '/admin-dashboard';
          case UserRole.ACCOUNTANT: return '/finance';
          default: return '/';
      }
  };

  const handleRoleSelect = (role: UserRole) => {
    setCurrentUserRole(role);
    navigate(getDashboardPath(role));
  };
  
  const handleLogout = () => {
    setCurrentUserRole(null);
    navigate('/');
  };

  const handleProfileClick = () => navigate('/profile');
  const handleSelectPatient = (patientId: string) => navigate(`/patients/${patientId}`);
  const handleEditPatient = (patientId: string) => navigate(`/patients/${patientId}/edit`);
  const handleAddNewPatient = () => navigate('/register');
  const handleSelectPractitioner = (practitionerId: string) => navigate(`/practitioners/${practitionerId}`);

  const handleStartDiagnosis = async (appointmentId: string) => {
    const app = appointments.find(a => a.id === appointmentId);
    if (app) {
        stopCall(appointmentId);
        try {
            await updateAppointmentStatus(appointmentId, 'In Progress');
            navigate(`/diagnosis/${appointmentId}`);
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
        navigate(`/prescription/${appointmentId}`);
    } else {
        showToast(t.appointmentNotFound, "error");
    }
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
            navigate('/patients');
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
                    showToast(`${appointment.patientName} has been checked in.`, 'success');
                } catch (error) {
                    showToast('Check-in failed.', 'error');
                }
                closeConfirmationModal();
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
                closeConfirmationModal();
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
            setCancellationReasonInput('');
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
                    closeConfirmationModal();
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
                    closeConfirmationModal();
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
                const respondedToCall = stopCall(appointmentId);
                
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
                closeConfirmationModal();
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
            
            if (announcementSettings.pushNotificationRoles && announcementSettings.pushNotificationRoles.length > 0) {
                setTimeout(() => {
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
    
    const handleAddPatientWrapper = async (patientData: Omit<Patient, 'id'>) => {
        try {
            await addPatient(patientData);
            showToast(t.registrationSuccess, 'success');
            navigate('/patients');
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
                closeConfirmationModal();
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
                    navigate('/practitioner-dashboard');
                    showToast(t.diagnosisSavedSuccess, 'success');
                } catch (error) {
                    showToast('Failed to save diagnosis.', 'error');
                }
                closeConfirmationModal();
            },
            t.confirmDiagnosisSaveBtn,
            'warning'
        );
    };

    const handleSavePrescription = async (updatedAppointment: Appointment) => {
        try {
            await updateAppointment(updatedAppointment);
            navigate('/practitioner-dashboard');
            showToast(t.prescriptionSavedSuccess, 'success');
        } catch (error) {
            showToast('Failed to save prescription.', 'error');
        }
    }
    
    const handleEndOfDayProcessing = () => {
        openConfirmationModal(
            t.endOfDayTitle,
            <>{t.endOfDayDesc}</>,
            () => {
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
                
                closeConfirmationModal();
            },
            t.endOfDayBtn,
            'danger'
        );
    };

    const handleGeneralAnnouncement = (type: 'prayer' | 'break') => {
        const message = type === 'prayer' ? t.prayerBreak : t.generalBreak;
        showToast(message, 'success');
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

    const PatientDetailsWrapper = () => {
        const { id } = useParams();
        if (!id) return <Navigate to="/patients" />;
        return <PatientDetails patientId={id} patients={patients} appointments={appointments} navigate={navigate} />;
    };
    
    const PatientEditWrapper = () => {
        const { id } = useParams();
        const patientToEdit = patients.find(p => p.id === id);
        if (!patientToEdit) {
            showToast(t.patientEditError, "error");
            return <Navigate to="/patients" />;
        }
        return <PatientEdit patient={patientToEdit} onUpdatePatient={handleUpdatePatientWrapper} navigate={navigate} />;
    };

    const DiagnosisFormWrapper = () => {
        const { id } = useParams();
        const app = appointments.find(a => a.id === id);
        const patient = app ? patients.find(p => p.id === app.patientId) : undefined;
        if (!app || !patient) {
            showToast(t.diagnosisStartError, "error");
            return <Navigate to="/practitioner-dashboard" />;
        }
        return <DiagnosisForm appointment={app} patient={patient} instructionsList={practitionerInstructions} chiefComplaintsList={chiefComplaintsList} diagnosesList={diagnosesList} onSave={handleSaveDiagnosis} navigate={navigate} />;
    };

    const PrescriptionGeneratorWrapper = () => {
        const { id } = useParams();
        const app = appointments.find(a => a.id === id);
        const patient = app ? patients.find(p => p.id === app.patientId) : undefined;
        const practitioner = app ? (practitioners.find(p => p.id === app.practitionerId) || practitioners[0]) : practitioners[0];
        if (!app || !patient || !practitioner) {
            showToast(t.prescriptionStartError, "error");
            return <Navigate to="/practitioner-dashboard" />;
        }
        return <PrescriptionGenerator appointment={app} patient={patient} practitioner={practitioner} onSave={handleSavePrescription} navigate={navigate} showToast={showToast} />;
    };
    
    const ProfileWrapper = () => {
        if (!userRole) return <Navigate to="/" />;

        if (userRole === UserRole.PATIENT) {
            const patientToEdit = patients.find(p => p.id === 'P00123'); // Mock logged-in patient
            if (!patientToEdit) {
                showToast(t.patientEditError, "error");
                return <Navigate to="/patient-dashboard" />;
            }
            return <PatientEdit patient={patientToEdit} onUpdatePatient={handleUpdatePatientWrapper} navigate={navigate} />;
        }
        
        if (userRole === UserRole.PRACTITIONER) {
            const practitionerToEdit = practitioners.find(p => p.id === 'PR001'); // Mock
            if (!practitionerToEdit) {
                 showToast(t.practitionerNotFound, "error");
                 return <Navigate to="/practitioner-dashboard" />;
            }
            return <PractitionerProfileEdit practitioner={practitionerToEdit} onUpdatePractitioner={updatePractitioner} navigate={navigate} />;
        }

        const userToEdit = users.find(u => u.role === userRole);
        if (!userToEdit) {
            showToast(t.userNotFound, 'error');
            return <Navigate to="/" />;
        }
        return <UserProfileEdit user={userToEdit} onUpdateUser={updateUser} navigate={navigate} />;
    };


  const appointmentToPrint = appointmentToPrintId ? appointments.find(a => a.id === appointmentToPrintId) : null;
  const patientForToken = appointmentToPrint ? patients.find(p => p.id === appointmentToPrint.patientId) : null;

  const renderApp = (content: React.ReactNode) => (
    <>
      {toastProps && <Toast {...toastProps} />}
      <ConfirmationModal {...modalProps} />
      {AudioPlayer}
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
                <button onClick={toggleLanguage} className="p-3 rounded-full text-[--text-muted] bg-[--bg-card]/50 hover:bg-[--bg-soft] transition-colors font-semibold" aria-label="Toggle language">
                    {language === 'bn' ? 'EN' : 'বাংলা'}
                </button>
                <button onClick={toggleTextSize} className="p-3 rounded-full text-[--text-muted] bg-[--bg-card]/50 hover:bg-[--bg-soft] transition-colors" title={textSize === 'normal' ? t.fontLarge : t.fontNormal} aria-label="Toggle text size">
                    <IconFontSize className="w-6 h-6" />
                </button>
                <button onClick={toggleTheme} className="p-3 rounded-full text-[--text-muted] bg-[--bg-card]/50 hover:bg-[--bg-soft] transition-colors" aria-label="Toggle theme" title={theme === 'light' ? t.darkTheme : t.lightTheme}>
                    {theme === 'light' ? <IconMoon className="w-6 h-6" /> : <IconSun className="w-6 h-6" />}
                </button>
            </div>
            <Routes>
                <Route path="/" element={<RoleSelectionScreen onSelect={handleRoleSelect} brandingSettings={brandingSettings} t={t} />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
            <SecurityTip />
        </div>
    );
  }
  
  const mainContent = (
    <Routes>
        {/* Dashboards */}
        <Route path="/admin-dashboard" element={<AdminDashboard appointments={appointments} patients={patients} onSelectPatient={handleSelectPatient} onCheckInPatient={handlePatientCheckIn} onPrintToken={handleRequestPrintToken} onVerifyAppointment={(id) => handleAppointmentStatusChange(id, 'Verified')} onCallNextPatient={handleCallNextPatient} onEndOfDay={handleEndOfDayProcessing} currentlyCalledPatientId={currentlyCalledPatientId} />} />
        <Route path="/reception-dashboard" element={<ReceptionDashboard appointments={appointments} patients={patients} onSelectPatient={handleSelectPatient} onCheckInPatient={handlePatientCheckIn} onPrintToken={handleRequestPrintToken} onVerifyAppointment={(id) => handleAppointmentStatusChange(id, 'Verified')} tasks={tasks.filter(t => t.role === UserRole.RECEPTIONIST)} onAddTask={(text) => addTask(text, UserRole.RECEPTIONIST)} onToggleTask={toggleTask} onReorderTasks={reorderTasks} onCallNextPatient={handleCallNextPatient} onEndOfDay={handleEndOfDayProcessing} currentlyCalledPatientId={currentlyCalledPatientId} showToast={showToast} />} />
        <Route path="/practitioner-dashboard" element={<PractitionerDashboard appointments={appointments} practitioners={practitioners} onStartDiagnosis={handleStartDiagnosis} onSelectPractitioner={handleSelectPractitioner} onGeneratePrescription={handleGeneratePrescription} tasks={tasks.filter(t => t.role === UserRole.PRACTITIONER)} onAddTask={(text) => addTask(text, UserRole.PRACTITIONER)} onToggleTask={toggleTask} onReorderTasks={reorderTasks} />} />
        <Route path="/patient-dashboard" element={<PatientDashboard appointments={appointments.filter(a => a.patientId === 'P00123')} patient={patients.find(p => p.id === 'P00123')!} currentlyCalledPatientId={currentlyCalledPatientId} />} />
        
        {/* General Routes */}
        <Route path="/register" element={<PatientRegistration navigate={navigate} showToast={showToast} onAddPatient={handleAddPatientWrapper} />} />
        <Route path="/book-appointment" element={<AppointmentBooking onBookAppointment={handleBookAppointmentWrapper} patientId={'P00125'} patients={patients} navigate={navigate} termsAndConditions={agreementSettings.termsAndConditions} showToast={showToast} chiefComplaintsList={chiefComplaintsList} />} />
        <Route path="/appointments" element={<Appointments appointments={appointments} onSelectPatient={handleSelectPatient} onUpdateAppointmentStatus={handleAppointmentStatusChange} onUpdateAppointmentNotes={handleUpdateAppointmentNotes} onUpdateAttendeeStatus={handleUpdateAttendeeStatus} />} />
        <Route path="/verify" element={<CheckInVerification appointments={appointments} onSelectPatient={handleSelectPatient} onCheckIn={handlePatientCheckIn} onVerify={(id) => handleAppointmentStatusChange(id, 'Verified')} />} />
        <Route path="/patients" element={<PatientManagement patients={patients} appointments={appointments} onSelectPatient={handleSelectPatient} onUpdateAppointmentStatus={handleAppointmentStatusChange} onAddNewPatient={handleAddNewPatient} onEditPatient={handleEditPatient} onSpecialCheckIn={handleSpecialCheckIn} showToast={showToast} />} />
        <Route path="/patients/:id" element={<PatientDetailsWrapper />} />
        <Route path="/patients/:id/edit" element={<PatientEditWrapper />} />
        <Route path="/finance" element={<Finance appointments={appointments} onAcceptPayment={handleAcceptPayment} />} />
        <Route path="/inventory" element={<Inventory inventoryItems={inventory} />} />
        <Route path="/reports" element={<Reports appointments={appointments} patients={patients} inventoryItems={inventory} />} />
        <Route path="/settings" element={<SystemSettings tokenSettings={tokenSettings} onUpdateTokenSettings={setTokenSettings} brandingSettings={brandingSettings} onUpdateBrandingSettings={setBrandingSettings} practitionerInstructions={practitionerInstructions} onUpdateInstructions={setPractitionerInstructions} chiefComplaintsList={chiefComplaintsList} onUpdateChiefComplaints={setChiefComplaintsList} diagnosesList={diagnosesList} onUpdateDiagnoses={setDiagnosesList} agreementSettings={agreementSettings} onUpdateAgreementSettings={setAgreementSettings} users={users} onAddUser={addUser} onUpdateUser={updateUser} onDeleteUser={deleteUser} onResetPassword={resetUserPassword} announcementSettings={announcementSettings} onUpdateAnnouncementSettings={setAnnouncementSettings} onGeneralAnnouncement={handleGeneralAnnouncement} articles={articles} onAddArticle={addArticle} showToast={showToast} rolePermissions={rolePermissions} onUpdateRolePermissions={updateRolePermissions} />} />
        <Route path="/audit-log" element={<AuditLog logs={auditLogs} />} />
        <Route path="/diagnosis/:id" element={<DiagnosisFormWrapper />} />
        <Route path="/prescription/:id" element={<PrescriptionGeneratorWrapper />} />
        <Route path="/profile" element={<ProfileWrapper />} />
        <Route path="/educational-content" element={<EducationalContent articles={articles} />} />

        {/* Redirect from root to the correct dashboard */}
        <Route path="/" element={<Navigate to={getDashboardPath(userRole)} replace />} />

        {/* Fallback for unmatched routes */}
        <Route path="*" element={<div className="p-8 text-center"><h1 className="text-2xl font-bold">404 - Not Found</h1></div>} />
    </Routes>
  );

  return renderApp(
    <div className="flex h-screen bg-[--bg-default] text-[--text-default]">
      <Sidebar navigate={navigate} userRole={userRole} location={location} softwareLogoUrl={brandingSettings.softwareLogoUrl} />
      <div className="flex-1 flex flex-col overflow-hidden md:ml-64">
        <Topbar toggleTheme={toggleTheme} theme={theme} handleLogout={handleLogout} toggleTextSize={toggleTextSize} textSize={textSize} onProfileClick={handleProfileClick}/>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[--bg-default] p-4 sm:p-6 pb-28 md:pb-6" key={location.pathname}>
          <div className="animate-fade-in-up">
            {mainContent}
          </div>
        </main>
      </div>
       <BottomNavBar 
            navigate={navigate} 
            userRole={userRole} 
            location={location}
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