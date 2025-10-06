import React, { useMemo, useState } from 'react';
import { Appointment, Patient } from '../types';
import { IconCalendar, IconUsers, IconXCircle, IconSearch, IconPrinter, IconCheckCircle, IconFileText, IconVolume2, IconStethoscope } from '../components/Icons';
import AppointmentCard from '../components/AppointmentCard';
import { useAppContext } from '../context/AppContext';

interface AdminDashboardProps {
    appointments: Appointment[];
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
    onCheckInPatient: (appointmentId: string) => void;
    onPrintToken: (appointmentId: string) => void;
    onVerifyAppointment: (appointmentId: string) => void;
    onCallNextPatient: () => void;
    onEndOfDay: () => void;
    currentlyCalledPatientId: string | null;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ appointments, patients, onSelectPatient, onCheckInPatient, onPrintToken, onVerifyAppointment, onCallNextPatient, onEndOfDay, currentlyCalledPatientId }) => {
    const [activeTab, setActiveTab] = useState<'queue' | 'pending' | 'allToday' | 'tomorrow'>('queue');
    const [searchTerm, setSearchTerm] = useState('');
    const { hasPermission, t, state } = useAppContext();
    const { language } = state;
    const canCallPatient = hasPermission('usePatientCalling');

    const { todaysAppointments, tomorrowsAppointments } = useMemo(() => {
        const todayStr = new Date().toDateString();
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toDateString();
        return {
            todaysAppointments: appointments.filter(app => new Date(app.date).toDateString() === todayStr),
            tomorrowsAppointments: appointments.filter(app => new Date(app.date).toDateString() === tomorrowStr),
        };
    }, [appointments]);

    const checkedInQueue = useMemo(() => todaysAppointments
        .filter(app => app.status === 'Checked-in')
        .sort((a, b) => (a.serialNumber ?? Infinity) - (b.serialNumber ?? Infinity)), [todaysAppointments]);
    
    const pendingVerificationList = useMemo(() => todaysAppointments
        .filter(app => app.status === 'Pending' || app.status === 'Confirmed')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()), [todaysAppointments]);
    
    const nextPatientToCall = useMemo(() => checkedInQueue.find(a => !a.missedTurn), [checkedInQueue]);
    const inProgressAppointment = useMemo(() => todaysAppointments.find(a => a.status === 'In Progress'), [todaysAppointments]);
    const calledAppointment = useMemo(() => currentlyCalledPatientId ? todaysAppointments.find(a => a.patientId === currentlyCalledPatientId) : null, [todaysAppointments, currentlyCalledPatientId]);

    const isCallInProgress = !!calledAppointment || !!inProgressAppointment;

    const currentList = useMemo(() => {
        let list: Appointment[] = [];
        switch (activeTab) {
            case 'queue': list = checkedInQueue; break;
            case 'pending': list = pendingVerificationList; break;
            case 'allToday': list = todaysAppointments; break;
            case 'tomorrow': list = tomorrowsAppointments; break;
        }
        if (!searchTerm.trim()) return list;
        return list.filter(app =>
            app.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.patientId.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [activeTab, searchTerm, checkedInQueue, pendingVerificationList, todaysAppointments, tomorrowsAppointments]);

    const tabData = {
        queue: { title: t.todaysQueue, count: checkedInQueue.length },
        pending: { title: t.pendingForVerification, count: pendingVerificationList.length },
        allToday: { title: t.allToday, count: todaysAppointments.length },
        tomorrow: { title: t.tomorrowsList, count: tomorrowsAppointments.length },
    };

    const TabButton: React.FC<{tabKey: 'queue' | 'pending' | 'allToday' | 'tomorrow'}> = ({ tabKey }) => (
        <button
            onClick={() => setActiveTab(tabKey)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === tabKey
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
            }`}
        >
            {tabData[tabKey].title} <span className="ml-1.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold px-2 py-0.5 rounded-full">{tabData[tabKey].count}</span>
        </button>
    );

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">{t.adminDashboard}</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="p-4 bg-gradient-to-br from-primary-400 to-primary-600 shadow-lg rounded-xl mr-4">
                        <IconCalendar className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t.totalAppointmentsToday}</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{todaysAppointments.length}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="p-4 bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg rounded-xl mr-4">
                        <IconUsers className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t.pendingVerification}</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{pendingVerificationList.length}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="p-4 bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg rounded-xl mr-4">
                        <IconCheckCircle className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t.checkedInToday}</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{checkedInQueue.length}</p>
                    </div>
                </div>
            </div>
            
             <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 mb-6">
                <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    {calledAppointment ? (
                        <div className="text-center sm:text-left animate-pulse w-full">
                            <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center sm:justify-start gap-2"><IconVolume2 className="w-6 h-6"/>{t.calling}...</h3>
                            <p className="text-slate-500 dark:text-slate-400">
                                {t.patient}: <span className="font-semibold">{calledAppointment.patientName}</span> ({t.serial}: {calledAppointment.serialNumber?.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')})
                            </p>
                        </div>
                    ) : inProgressAppointment ? (
                        <div className="text-center sm:text-left w-full">
                            <h3 className="text-lg font-bold text-sky-600 dark:text-sky-400 flex items-center justify-center sm:justify-start gap-2"><IconStethoscope className="w-6 h-6"/>{t.patientWithPractitioner}</h3>
                            <p className="text-slate-500 dark:text-slate-400">
                                {t.patient}: <span className="font-semibold">{inProgressAppointment.patientName}</span> ({t.serial}: {inProgressAppointment.serialNumber?.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')})
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="text-center sm:text-left">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">{t.callNextPatient}</h3>
                                {nextPatientToCall ? (
                                    <p className="text-slate-500 dark:text-slate-400">
                                        {t.nextToCall}: <span className="font-semibold text-primary-600 dark:text-primary-400">{nextPatientToCall.patientName}</span> ({t.serial}: {nextPatientToCall.serialNumber?.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')})
                                    </p>
                                ) : (
                                    <p className="text-slate-500 dark:text-slate-400">{t.noPatientsInQueue}</p>
                                )}
                            </div>
                            <button 
                                onClick={onCallNextPatient} 
                                disabled={!nextPatientToCall || isCallInProgress || !canCallPatient}
                                className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed dark:disabled:bg-slate-600 shadow-lg hover:shadow-emerald-500/30"
                                title={!canCallPatient ? "You do not have permission to perform this action." : ""}
                            >
                                <IconVolume2 className="w-6 h-6 mr-3"/>
                                {isCallInProgress ? t.callInProgress : t.call}
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-rose-200 dark:border-rose-700/50 mb-6 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">{t.endOfDayProcess}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {t.endOfDayProcessDesc}
                    </p>
                </div>
                <button 
                    onClick={onEndOfDay}
                    className="w-full sm:w-auto flex items-center justify-center px-5 py-3 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 transition-colors shadow-lg hover:shadow-rose-500/30">
                    <IconXCircle className="w-5 h-5 mr-3"/>
                    {t.endOfDay}
                </button>
            </div>

            <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <div className="flex flex-col md:flex-row justify-between items-center p-4 border-b border-slate-200 dark:border-slate-800 gap-4">
                    <div className="flex flex-wrap">
                        <TabButton tabKey="queue" />
                        <TabButton tabKey="pending" />
                        <TabButton tabKey="allToday" />
                        <TabButton tabKey="tomorrow" />
                    </div>
                    <div className="relative w-full md:w-auto md:max-w-xs">
                        <input
                            type="text"
                            placeholder={t.searchInList}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <IconSearch className="h-5 w-5 text-slate-400" />
                        </div>
                    </div>
                </div>
                <div className="p-4 space-y-3">
                    {currentList.length > 0 ? (
                        currentList.map((app, index) => {
                            const patient = patients.find(p => p.id === app.patientId);
                            const isHighlighted = (calledAppointment && app.id === calledAppointment.id) || (inProgressAppointment && app.id === inProgressAppointment.id);
                            return <AppointmentCard 
                                key={app.id} 
                                appointment={app} 
                                patient={patient} 
                                onVerify={onVerifyAppointment}
                                onCheckIn={onCheckInPatient}
                                onPrint={onPrintToken}
                                onSelectPatient={onSelectPatient}
                                index={index}
                                isHighlighted={isHighlighted}
                            />;
                        })
                    ) : (
                        <p className="text-center py-12 text-slate-500 dark:text-slate-400">{t.noAppointmentsInList}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;