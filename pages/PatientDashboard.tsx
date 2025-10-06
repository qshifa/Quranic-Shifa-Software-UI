import React from 'react';
import { Appointment, Patient } from '../types';
import { IconFileText, IconDollarSign, IconBellRing } from '../components/Icons';
import { getStatusChip } from '../components/utils';
import { useAppContext } from '../context/AppContext';

// This is a placeholder for a real QR code component like qrcode.react
const QRCodePlaceholder = () => (
    <div className="bg-white p-2 rounded-md shadow-inner">
        {/* A simplified SVG to represent a QR code */}
        <svg viewBox="0 0 100 100" className="w-full h-auto text-slate-800">
            <rect x="10" y="10" width="25" height="25" fill="currentColor"/>
            <rect x="15" y="15" width="15" height="15" fill="white"/>
            <rect x="65" y="10" width="25" height="25" fill="currentColor"/>
            <rect x="70" y="15" width="15" height="15" fill="white"/>
            <rect x="10" y="65" width="25" height="25" fill="currentColor"/>
            <rect x="15" y="70" width="15" height="15" fill="white"/>
            <rect x="40" y="40" width="5" height="5" fill="currentColor"/>
            <rect x="50" y="10" width="5" height="5" fill="currentColor"/><rect x="45" y="15" width="5" height="5" fill="currentColor"/>
            <rect x="10" y="40" width="5" height="5" fill="currentColor"/><rect x="15" y="45" width="5" height="5" fill="currentColor"/>
            <rect x="40" y="65" width="5" height="5" fill="currentColor"/><rect x="45" y="70" width="5" height="5" fill="currentColor"/>
            <rect x="65" y="40" width="5" height="5" fill="currentColor"/><rect x="70" y="45" width="5" height="5" fill="currentColor"/>
            <rect x="80" y="50" width="5" height="5" fill="currentColor"/><rect x="55" y="55" width="5" height="5" fill="currentColor"/>
            <rect x="45" y="80" width="5" height="5" fill="currentColor"/><rect x="85" y="85" width="5" height="5" fill="currentColor"/>
        </svg>
    </div>
);

interface PatientDashboardProps {
    appointments: Appointment[];
    patient: Patient;
    currentlyCalledPatientId?: string | null;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ appointments, patient, currentlyCalledPatientId }) => {
    const { t } = useAppContext();

    const upcomingAppointment = appointments.find(app => 
        app.patientId === patient.id && 
        (app.status === 'Confirmed' || app.status === 'Pending' || app.status === 'Verified' || app.status === 'In Progress')
    );
    
    const latestCompletedAppointment = [...appointments]
        .filter(app => app.status === 'Completed' || app.status === 'Checked-in' || app.treatmentStatus === 'Incomplete')
        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

    const totalFee = (latestCompletedAppointment?.consultationFee || 0) + (latestCompletedAppointment?.treatmentFee || 0);
    const amountDue = totalFee - (latestCompletedAppointment?.amountPaid || 0);

    return (
        <div className="container mx-auto">
            {currentlyCalledPatientId === patient.id && (
              <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-900 max-w-lg w-full p-8 sm:p-12 rounded-2xl text-center shadow-2xl border border-primary-500/50 animate-fade-in-up">
                  <IconBellRing className="w-20 h-20 text-primary-500 mx-auto mb-6 animate-pulse" />
                  <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">আপনার সিরিয়াল ডাক পড়েছে</h2>
                  <p className="text-lg sm:text-xl mt-4 text-slate-600 dark:text-slate-300">অনুগ্রহ করে চেম্বারে প্রবেশ করুন</p>
                  {/* In a real app, an <audio> element would be here to play a pre-recorded voice message. */}
                  {/* <audio src={announcementSettings.callNextVoiceUrl} autoPlay /> */}
                  <p className="text-sm mt-6 text-slate-500 dark:text-slate-400">( একটি ভয়েস নোটিফিকেশন প্লে হবে )</p>
                  <p className="text-xs mt-2 text-slate-400">এই বার্তাটি ৩০ সেকেন্ড পর চলে যাবে।</p>
                </div>
              </div>
            )}
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">রোগীর ড্যাশবোর্ড</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                 <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center text-center md:col-span-2 animate-fade-in-up">
                    <img src={patient.profilePictureUrl} alt="Patient" className="w-24 h-24 rounded-full mb-4 border-4 border-primary-300"/>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">স্বাগতম, {patient.name}</h2>
                    <p className="text-slate-500 dark:text-slate-400">রোগীর আইডি: {patient.id}</p>
                </div>
            </div>

            {upcomingAppointment && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 hover:shadow-lg transition-shadow animate-fade-in-up" style={{animationDelay: '100ms'}}>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">আপনার আসন্ন অ্যাপয়েন্টমেন্ট</h3>
                        <div className="space-y-3">
                            <p className="text-slate-700 dark:text-slate-300"><strong>তারিখ:</strong> {new Intl.DateTimeFormat('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(upcomingAppointment.date))}</p>
                            <p className="text-slate-700 dark:text-slate-300"><strong>সময়:</strong> {upcomingAppointment.time}</p>
                            <div className="flex items-center">
                                <p className="text-slate-700 dark:text-slate-300 mr-2"><strong>স্ট্যাটাস:</strong></p>
                                {/* The call to getStatusChip is now correct after updating the function signature. */}
                                {getStatusChip(upcomingAppointment.status, t)}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center text-center hover:shadow-lg transition-shadow animate-fade-in-up" style={{animationDelay: '200ms'}}>
                         <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">আপনার ইউনিক QR কোড</h3>
                        <div className="max-w-[150px]">
                            <QRCodePlaceholder />
                        </div>
                        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">চেক-ইন করার জন্য রিসেপশনে এই কোডটি দেখান।</p>
                    </div>
                </div>
            )}
            
             {latestCompletedAppointment && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 hover:shadow-lg transition-shadow animate-fade-in-up" style={{animationDelay: '300ms'}}>
                         <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                             <IconFileText className="w-6 h-6 mr-3 text-primary-500"/>
                             সর্বশেষ চিকিৎসার পরামর্শ
                        </h3>
                        {latestCompletedAppointment.practitionerInstructions && latestCompletedAppointment.practitionerInstructions.length > 0 ? (
                            <ul className="list-disc list-inside space-y-2 text-slate-700 dark:text-slate-300">
                               {latestCompletedAppointment.practitionerInstructions.map((inst, index) => <li key={index}>{inst}</li>)}
                            </ul>
                        ) : (
                            <p className="text-slate-500 dark:text-slate-400">কোনো বিশেষ পরামর্শ দেওয়া হয়নি।</p>
                        )}
                        {latestCompletedAppointment.treatmentStatus === 'Incomplete' && (
                             <div className="mt-4 p-3 rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-semibold">
                                 আপনার চিকিৎসা অসম্পূর্ণ রয়েছে। অনুগ্রহ করে সেন্টারে যোগাযোগ করুন।
                            </div>
                        )}
                    </div>
                     <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 hover:shadow-lg transition-shadow animate-fade-in-up" style={{animationDelay: '400ms'}}>
                         <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                             <IconDollarSign className="w-6 h-6 mr-3 text-emerald-500"/>
                            পেমেন্টের বিবরণ
                        </h3>
                        <div className="space-y-3 text-slate-700 dark:text-slate-300">
                            <p><strong>কনসাল্টেশন ফি:</strong> ৳{latestCompletedAppointment.consultationFee?.toLocaleString('bn-BD') || 'N/A'}</p>
                            {latestCompletedAppointment.treatmentFee && <p><strong>চিকিৎসা ফি:</strong> ৳{latestCompletedAppointment.treatmentFee.toLocaleString('bn-BD')}</p>}
                            <p><strong>মোট পরিশোধিত:</strong> ৳{latestCompletedAppointment.amountPaid?.toLocaleString('bn-BD') || '০'}</p>
                            <hr className="dark:border-slate-700"/>
                            {amountDue > 0 ? (
                                <p className="text-xl font-bold text-red-600 dark:text-red-400"><strong>বকেয়া:</strong> ৳{amountDue.toLocaleString('bn-BD')}</p>
                            ): (
                                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">পেমেন্ট সম্পন্ন</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PatientDashboard;