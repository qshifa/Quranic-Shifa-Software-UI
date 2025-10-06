import React from 'react';
import { Appointment, Patient } from '../types';
import { getStatusChip } from './utils';
import { IconPrinter, IconCheckCircle, IconFileText } from './Icons';
import { useAppContext } from '../context/AppContext';

interface AppointmentCardProps {
    appointment: Appointment;
    patient?: Patient;
    onVerify: (id: string) => void;
    onCheckIn: (id: string) => void;
    onPrint: (id: string) => void;
    onSelectPatient: (id: string) => void;
    index: number;
    isHighlighted?: boolean;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ appointment, patient, onVerify, onCheckIn, onPrint, onSelectPatient, index, isHighlighted }) => {
    const { t, state } = useAppContext();
    const { language } = state;
    const baseBtnClass = "px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 justify-center transition-all duration-200 ease-in-out transform hover:scale-105";
    
    return (
        <div 
            className={`bg-[--bg-soft] p-4 rounded-xl shadow-sm border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition-all duration-300 animate-fade-in-up ${isHighlighted ? 'border-[--color-primary] ring-2 ring-[--color-primary]/30' : 'border-[--border-default] hover:border-[--color-primary]/50'}`}
            style={{ animationDelay: `${index * 50}ms` }}
        >
            <div className="flex items-center gap-4 w-full sm:w-auto">
                <img src={patient?.profilePictureUrl || 'https://i.pravatar.cc/150'} alt={patient?.name} className="w-12 h-12 rounded-full object-cover"/>
                <div>
                    <button onClick={() => onSelectPatient(appointment.patientId)} className="font-bold text-[--text-heading] hover:underline text-left">{appointment.patientName}</button>
                    <p className="text-sm text-[--text-muted]">{appointment.patientId}</p>
                </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full sm:w-auto">
                 <div className="flex items-center gap-4">
                    <div className="text-sm text-center">
                        <p className="font-semibold text-[--text-heading]">{appointment.time}</p>
                        {appointment.serialNumber && <p className="text-xs text-[--text-muted]">{t.serial}: {appointment.serialNumber.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}</p>}
                    </div>
                    {getStatusChip(appointment.status, t)}
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                     {(appointment.status === 'Pending' || appointment.status === 'Confirmed') && (
                        <button onClick={() => onVerify(appointment.id)} className={`${baseBtnClass} text-[--color-primary-text] bg-[--color-primary-soft] hover:opacity-80`}>
                            <IconCheckCircle className="w-4 h-4" /> {t.verify}
                        </button>
                    )}
                    {appointment.status === 'Verified' && (
                        <button onClick={() => onCheckIn(appointment.id)} className={`${baseBtnClass} text-[--color-success-text] bg-[--color-success-soft] hover:opacity-80`}>
                            <IconCheckCircle className="w-4 h-4" /> {t.checkIn}
                        </button>
                    )}
                     {(appointment.serialNumber || (appointment.treatmentStatus === 'Incomplete' && appointment.status === 'Checked-in')) && (
                        <button onClick={() => onPrint(appointment.id)} className={`${baseBtnClass} text-[--color-primary-text] bg-[--color-primary-soft] hover:opacity-80`}>
                            <IconPrinter className="w-4 h-4" /> {t.serialToken}
                        </button>
                    )}
                    <button onClick={() => onSelectPatient(appointment.patientId)} className={`${baseBtnClass} text-[--text-heading] bg-[--bg-soft] hover:bg-[--border-default]`}>
                        <IconFileText className="w-4 h-4" /> {t.details}
                    </button>
                </div>
            </div>
        </div>
    )
};

export default AppointmentCard;