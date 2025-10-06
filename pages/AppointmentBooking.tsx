import React, { useState, useEffect, useRef } from 'react';
import { Appointment, View, AdditionalMember, Patient } from '../types';
import { IconCheckCircle, IconUserPlus, IconXCircle, IconUser, IconDownload, IconShare2, IconSpinner, IconPrinter, IconAlertTriangle } from '../components/Icons';
import { ToastType } from '../components/Toast';

// Declarations for global libraries from CDN
declare const html2canvas: any;
declare const jspdf: any;

interface AppointmentBookingProps {
    onBookAppointment: (newAppointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>) => Promise<Appointment | undefined>;
    patientId: string;
    patients: Patient[];
    navigate: (view: View) => void;
    termsAndConditions: string;
    showToast: (message: string, type: ToastType) => void;
    chiefComplaintsList: string[];
}

interface TimeSlot {
    time: string;
    status: 'available' | 'booked';
}

const QRCode: React.FC<{ data: string; size?: number }> = ({ data, size = 150 }) => {
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
        data
    )}&size=${size}x${size}&margin=0&bgcolor=ffffff`;
    
    return (
         <div className="bg-white p-1 rounded-sm shadow-inner border w-full h-full">
            <img src={qrCodeUrl} alt="Appointment QR Code" className="w-full h-full object-contain" />
        </div>
    );
};

const AppointmentBooking: React.FC<AppointmentBookingProps> = ({ onBookAppointment, patientId, patients, navigate, termsAndConditions, showToast, chiefComplaintsList }) => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [slots, setSlots] = useState<TimeSlot[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [notes, setNotes] = useState('');
    const [selectedComplaints, setSelectedComplaints] = useState<string[]>([]);
    const [additionalMembers, setAdditionalMembers] = useState<Omit<AdditionalMember, 'id' | 'status'>[]>([]);
    const [newMember, setNewMember] = useState({ name: '', age: '', relation: '' });
    const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);
    const [showAddMemberForm, setShowAddMemberForm] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [reasonForRebooking, setReasonForRebooking] = useState('');
    
    const [representative, setRepresentative] = useState({ name: '', relation: '', mobile: '' });
    const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
    
    const confirmationCardRef = useRef<HTMLDivElement>(null);
    const [isDownloading, setIsDownloading] = useState(false);

    const patient = patients.find(p => p.id === patientId);
    const isAbroadPatient = patient?.country === 'Abroad';

    useEffect(() => {
        if (selectedDate) {
            // These values would come from System Settings in a real app
            const officeStartTime = { hour: 10, minute: 0 };
            const officeEndTime = { hour: 18, minute: 0 };
            const lunchBreakStartTime = { hour: 13, minute: 0 };
            const lunchBreakEndTime = { hour: 14, minute: 0 };
            const slotDurationMinutes = 20;
            const dailyAppointmentLimit = 20;

            const generatedSlots: TimeSlot[] = [];
            let currentTime = new Date(selectedDate);
            currentTime.setHours(officeStartTime.hour, officeStartTime.minute, 0, 0);

            let endTime = new Date(selectedDate);
            endTime.setHours(officeEndTime.hour, officeEndTime.minute, 0, 0);

            let lunchStart = new Date(selectedDate);
            lunchStart.setHours(lunchBreakStartTime.hour, lunchBreakStartTime.minute, 0, 0);
            
            let lunchEnd = new Date(selectedDate);
            lunchEnd.setHours(lunchBreakEndTime.hour, lunchBreakEndTime.minute, 0, 0);

            // Pseudo-randomly book some slots for demonstration
            const seed = selectedDate.getDate() + selectedDate.getMonth();
            const pseudoRandom = (index: number) => (Math.sin(seed * (index + 1)) * 10000) % 1 > 0.4; // ~60% available

            let slotIndex = 0;
            while (currentTime < endTime && generatedSlots.length < dailyAppointmentLimit) {
                // Check if current time is within lunch break
                if (currentTime >= lunchStart && currentTime < lunchEnd) {
                    currentTime.setMinutes(currentTime.getMinutes() + slotDurationMinutes);
                    continue;
                }
                
                const isToday = selectedDate.toDateString() === new Date().toDateString();
                const isPast = isToday && currentTime < new Date();

                generatedSlots.push({
                    time: currentTime.toLocaleTimeString('bn-BD', { hour: 'numeric', minute: '2-digit', hour12: true }),
                    status: isPast || !pseudoRandom(slotIndex) ? 'booked' : 'available',
                });

                currentTime.setMinutes(currentTime.getMinutes() + slotDurationMinutes);
                slotIndex++;
            }
            
            setSlots(generatedSlots);
            setSelectedSlot(null);
        }
    }, [selectedDate]);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const dateValue = e.target.value;
        if (dateValue) {
            const date = new Date(dateValue);
            const userTimezoneOffset = date.getTimezoneOffset() * 60000;
            setSelectedDate(new Date(date.getTime() + userTimezoneOffset));
        } else {
            setSelectedDate(null);
            setSlots([]);
        }
    };

    const handleSlotClick = (slotTime: string) => {
        setSelectedSlot(slotTime === selectedSlot ? null : slotTime);
    };

    const handleComplaintToggle = (complaint: string) => {
        setSelectedComplaints(prev =>
            prev.includes(complaint)
                ? prev.filter(c => c !== complaint)
                : [...prev, complaint]
        );
    };

    const handleAddMember = () => {
        if (newMember.name && newMember.age && newMember.relation) {
            setAdditionalMembers([...additionalMembers, { ...newMember, age: parseInt(newMember.age) }]);
            setNewMember({ name: '', age: '', relation: '' });
            setShowAddMemberForm(false);
        }
    };
    
    const handleRemoveMember = (index: number) => {
        setAdditionalMembers(additionalMembers.filter((_, i) => i !== index));
    };
    
    const handleRepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setRepresentative(prev => ({ ...prev, [name]: value }));
    };

    const validateForm = (): boolean => {
        const newErrors: Partial<Record<string, string>> = {};

        if (!selectedDate) newErrors.date = 'অনুগ্রহ করে একটি তারিখ নির্বাচন করুন।';
        if (!selectedSlot) newErrors.slot = 'অনুগ্রহ করে একটি সময় নির্বাচন করুন।';
        if (!agreedToTerms) newErrors.terms = 'আপনাকে অবশ্যই শর্তাবলীতে সম্মত হতে হবে।';

        if (patient?.missedAppointmentCount && patient.missedAppointmentCount > 0 && !reasonForRebooking.trim()) {
            newErrors.reasonForRebooking = 'পূর্ববর্তী অ্যাপয়েন্টমেন্ট অনুপস্থিতির জন্য কারণ উল্লেখ করুন।';
        }

        if (isAbroadPatient) {
            if (!representative.name.trim()) newErrors.repName = 'প্রতিনিধির নাম আবশ্যক।';
            if (!representative.relation.trim()) newErrors.repRelation = 'প্রতিনিধির সম্পর্ক আবশ্যক।';
            
            const phoneRegex = /^01[3-9]\d{8}$/;
            if (!representative.mobile.trim()) {
                newErrors.repMobile = 'প্রতিনিধির মোবাইল নম্বর আবশ্যক।';
            } else if (!phoneRegex.test(representative.mobile)) {
                newErrors.repMobile = 'অনুগ্রহ করে একটি ১১-সংখ্যার বৈধ বাংলাদেশী মোবাইল নম্বর লিখুন।';
            }
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateForm()) {
            showToast('অনুগ্রহ করে ফর্মের ত্রুটিগুলো சரி করুন।', 'error');
            return;
        }
        
        setIsSubmitting(true);
        
        const finalMembers: AdditionalMember[] = additionalMembers.map((member, index) => ({
            ...member,
            id: `M-${Date.now()}-${index}`,
            status: 'Pending'
        }));

        const newAppointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'> = {
            patientId: patientId,
            date: selectedDate!,
            slot: slots.findIndex(s => s.time === selectedSlot) + 1,
            time: selectedSlot!,
            status: 'Pending' as const,
            notes: notes,
            selectedChiefComplaints: selectedComplaints,
            reasonForRebooking: reasonForRebooking,
        };

        if (isAbroadPatient) {
            newAppointmentData.isAbroadPatient = true;
            newAppointmentData.representativeName = representative.name;
            newAppointmentData.representativeRelation = representative.relation;
            newAppointmentData.representativeMobile = representative.mobile;
        } else {
            newAppointmentData.additionalMembers = finalMembers;
        }

        try {
            const result = await onBookAppointment(newAppointmentData);
            if (result) {
                setConfirmedAppointment(result);
            }
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleShare = async () => {
        const shareData = {
            title: 'শিফা সেন্টারের অ্যাপয়েন্টমেন্ট',
            text: `আসসালামু আলাইকুম,\n\n${patient?.name}-এর জন্য একটি অ্যাপয়েন্টমেন্ট বুক করা হয়েছে।\n\nতারিখ: ${new Date(confirmedAppointment!.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}\nসময়: ${confirmedAppointment!.time}\n\nপ্রতিনিধি: ${confirmedAppointment!.representativeName} (${confirmedAppointment!.representativeRelation})\n\nঅনুগ্রহ করে চেক-ইন করার জন্য এই বার্তাটি সহ সেন্টারে উপস্থিত থাকুন।`,
        };
        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareData.text);
                showToast("আপনার ব্রাউজার শেয়ারিং সমর্থন করে না। বিবরণ ক্লিপবোর্ডে কপি করা হয়েছে।", "success");
            }
        } catch (err) {
            console.error('Error sharing:', err);
            showToast("শেয়ার করার সময় একটি সমস্যা হয়েছে।", "error");
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPdf = async () => {
        if (!confirmationCardRef.current || typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') {
            showToast('PDF তৈরির জন্য প্রয়োজনীয় লাইব্রেরি লোড হয়নি।', 'error');
            return;
        }
    
        setIsDownloading(true);
    
        const originalElement = confirmationCardRef.current;
        const elementToRender = originalElement.cloneNode(true) as HTMLElement;
    
        elementToRender.style.position = 'absolute';
        elementToRender.style.left = '-9999px';
        elementToRender.style.top = '-9999px';
        elementToRender.style.width = `${originalElement.offsetWidth}px`;
    
        const isDarkMode = document.documentElement.classList.contains('dark');
        if (isDarkMode) {
            const removeDarkClasses = (el: Element) => {
                const darkClasses = Array.from(el.classList).filter(c => c.startsWith('dark:'));
                if (darkClasses.length > 0) {
                    el.classList.remove(...darkClasses);
                }
                Array.from(el.children).forEach(removeDarkClasses);
            };
            removeDarkClasses(elementToRender);
        }
    
        elementToRender.classList.add('bg-white');
        
        document.body.appendChild(elementToRender);
    
        try {
            const canvas = await html2canvas(elementToRender, {
                scale: 2,
                useCORS: true,
                backgroundColor: '#ffffff'
            });
            const imgData = canvas.toDataURL('image/png');
    
            const { jsPDF } = jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min((pdfWidth - 20) / imgWidth, (pdfHeight - 20) / imgHeight);
            
            const imgX = (pdfWidth - imgWidth * ratio) / 2;
            const imgY = 10;
    
            pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
            pdf.save(`Appointment-Confirmation-${confirmedAppointment?.id}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            showToast("দুঃখিত, PDF তৈরি করতে একটি সমস্যা হয়েছে।", 'error');
        } finally {
            document.body.removeChild(elementToRender);
            setIsDownloading(false);
        }
    };

    const availableSlots = slots.filter(slot => slot.status === 'available');

    if (confirmedAppointment && patient) {
        return (
            <div className="bg-slate-100 dark:bg-slate-900 p-4 sm:p-8">
                <style>
                    {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                        #confirmation-card, #confirmation-card * {
                            visibility: visible;
                        }
                        #confirmation-card {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                            height: auto;
                            margin: 0;
                            padding: 20px;
                            border: none;
                            box-shadow: none;
                            background-color: #ffffff !important;
                            -webkit-print-color-adjust: exact;
                            color-adjust: exact;
                        }
                        #confirmation-card * {
                            color: #000000 !important;
                            background-color: transparent !important;
                        }
                        #confirmation-card .bg-primary-50, 
                        #confirmation-card .dark\\:bg-primary-900\\/50 {
                            background-color: #f1f5f9 !important;
                        }
                        #confirmation-card [class*="bg-white"] {
                            background-color: #ffffff !important;
                        }
                        .no-print {
                            display: none !important;
                        }
                    }
                    `}
                </style>
                <div className="max-w-2xl mx-auto">
                    <div className="text-center mb-6 no-print">
                        <IconCheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">বুকিং সফল হয়েছে!</h2>
                        <p className="text-slate-600 dark:text-slate-400">আপনার অ্যাপয়েন্টমেন্ট অনুমোদনের জন্য অপেক্ষমাণ আছে।</p>
                    </div>

                    <div ref={confirmationCardRef} id="confirmation-card" className="bg-white dark:bg-slate-800/50 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700/50 p-6 sm:p-8">
                        <div className="flex justify-between items-start pb-4 border-b-2 border-dashed dark:border-slate-700">
                             <div>
                                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">শিফা সেন্টার</h2>
                                <p className="text-slate-500 dark:text-slate-400">অ্যাপয়েন্টমেন্ট কনফারমেশন</p>
                            </div>
                            <div className="w-24 h-24 p-1 border rounded-md dark:border-slate-700 bg-white">
                                <QRCode data={confirmedAppointment.qrCodeData || ''} size={90} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                             <div>
                                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">রোগীর বিবরণ</h3>
                                <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{patient.name}</p>
                                <p className="text-slate-600 dark:text-slate-300">ID: {patient.id}</p>
                                <p className="text-slate-600 dark:text-slate-300">দেশ: {patient.country}</p>
                            </div>
                             {isAbroadPatient ? (
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">প্রতিনিধির বিবরণ</h3>
                                    <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{confirmedAppointment.representativeName}</p>
                                    <p className="text-slate-600 dark:text-slate-300">সম্পর্ক: {confirmedAppointment.representativeRelation}</p>
                                    <p className="text-slate-600 dark:text-slate-300">মোবাইল: {confirmedAppointment.representativeMobile}</p>
                                </div>
                             ) : (
                                confirmedAppointment.additionalMembers && confirmedAppointment.additionalMembers.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">অতিরিক্ত সদস্য</h3>
                                    <ul className="text-slate-600 dark:text-slate-300 list-disc list-inside">
                                        {confirmedAppointment.additionalMembers.map(m => <li key={m.id}>{m.name} ({m.relation})</li>)}
                                    </ul>
                                </div>
                                )
                             )}
                        </div>

                        <div className="mt-6 bg-primary-50 dark:bg-primary-500/10 rounded-lg p-4 flex justify-between items-center border border-primary-200 dark:border-primary-500/20">
                            <div>
                                <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-200">অ্যাপয়েন্টমেন্টের তারিখ</h3>
                                <p className="text-xl font-bold text-primary-900 dark:text-primary-100">{new Date(confirmedAppointment.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                            <div className="text-right">
                                 <h3 className="text-sm font-semibold text-primary-800 dark:text-primary-200">নির্ধারিত সময়</h3>
                                <p className="text-xl font-bold text-primary-900 dark:text-primary-100">{confirmedAppointment.time}</p>
                            </div>
                        </div>

                        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400 border-t border-dashed pt-4 dark:border-slate-700">
                           <p>অনুগ্রহ করে নির্ধারিত সময়ের ১৫ মিনিট পূর্বে উপস্থিত থাকুন। চেক-ইন করার জন্য রিসেপশনে এই কনফারমেশন কার্ড বা QR কোডটি দেখান।</p>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col sm:flex-row gap-4 no-print">
                        <button onClick={handleDownloadPdf} disabled={isDownloading} className="w-full flex items-center justify-center p-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70">
                             {isDownloading ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconDownload className="w-5 h-5 mr-2"/>}
                             {isDownloading ? 'ডাউনলোড হচ্ছে...' : 'ডাউনলোড (PDF)'}
                        </button>
                        <button onClick={handlePrint} className="w-full flex items-center justify-center p-3 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">
                            <IconPrinter className="w-5 h-5 mr-2"/> প্রিন্ট করুন
                        </button>
                        {isAbroadPatient && (
                            <button onClick={handleShare} className="w-full flex items-center justify-center p-3 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition-colors">
                                <IconShare2 className="w-5 h-5 mr-2"/> শেয়ার করুন
                            </button>
                        )}
                    </div>
                     <button onClick={() => navigate(View.PATIENT_DASHBOARD)} className="w-full text-center mt-4 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline no-print">
                        ড্যাশবোর্ডে ফিরে যান
                    </button>
                </div>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">অ্যাপয়েন্টমেন্ট বুকিং</h1>
            <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 p-6 sm:p-8 max-w-3xl mx-auto">
                 <form onSubmit={handleSubmit} className="space-y-8" noValidate>
                        <div>
                            <label htmlFor="appointment-date" className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                                ১. একটি তারিখ নির্বাচন করুন
                            </label>
                            <input type="date" id="appointment-date" name="appointment-date" onChange={handleDateChange} className="mt-1 block w-full md:w-1/2 input-class" required min={new Date().toISOString().split('T')[0]} />
                            {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
                        </div>

                        {selectedDate && (
                            <div>
                                <h3 className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-4">
                                    ২. একটি সময় নির্বাচন করুন
                                </h3>
                                <div className="flex flex-wrap gap-x-6 gap-y-2 mb-4 text-sm text-slate-600 dark:text-slate-400">
                                    <div className="flex items-center"><span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-900/50 mr-2 border border-emerald-300 dark:border-emerald-700"></span> পাওয়া যায়</div>
                                    <div className="flex items-center"><span className="w-4 h-4 rounded-full bg-primary-500 mr-2 border border-primary-600"></span> নির্বাচিত</div>
                                    <div className="flex items-center"><span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-700 mr-2 border border-slate-300 dark:border-slate-600"></span> বুকড</div>
                                </div>
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                                    {slots.map((slot) => {
                                        const isSelected = slot.time === selectedSlot;
                                        const isBooked = slot.status === 'booked';
                                        
                                        let buttonClass = "p-3 rounded-lg text-center font-semibold transition-all duration-200 border-2 ";

                                        if (isBooked) {
                                            buttonClass += "bg-slate-200 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500 border-slate-300 dark:border-slate-600 cursor-not-allowed line-through";
                                        } else if (isSelected) {
                                            buttonClass += "bg-primary-500 text-white border-primary-600 ring-2 ring-primary-300 dark:ring-primary-500 shadow-lg";
                                        } else { // Available
                                            buttonClass += "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-200 dark:hover:bg-emerald-800/60 cursor-pointer";
                                        }
                                        
                                        return (
                                            <button 
                                                type="button" 
                                                key={slot.time} 
                                                onClick={() => !isBooked && handleSlotClick(slot.time)} 
                                                className={buttonClass}
                                                disabled={isBooked}
                                                aria-label={`Slot at ${slot.time}, Status: ${isBooked ? 'Booked' : isSelected ? 'Selected' : 'Available'}`}
                                            >
                                                {slot.time}
                                            </button>
                                        );
                                    })}
                                </div>
                                 {errors.slot && <p className="text-red-500 text-sm mt-2">{errors.slot}</p>}
                                 {availableSlots.length === 0 && slots.length > 0 && <p className="mt-4 text-center text-slate-500 dark:text-slate-400">এই তারিখে কোনো স্লট খালি নেই।</p>}
                            </div>
                        )}
                        
                        <div>
                            {isAbroadPatient ? (
                                <>
                                    <h3 className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                                        ৩. প্রতিনিধির বিবরণ দিন
                                    </h3>
                                    <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border dark:border-slate-700 space-y-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label htmlFor="rep-name" className="text-sm font-medium">প্রতিনিধির নাম</label>
                                                <input type="text" id="rep-name" name="name" value={representative.name} onChange={handleRepChange} className="w-full input-class" />
                                                {errors.repName && <p className="text-red-500 text-xs mt-1">{errors.repName}</p>}
                                            </div>
                                            <div>
                                                <label htmlFor="rep-relation" className="text-sm font-medium">রোগীর সাথে সম্পর্ক</label>
                                                <input type="text" id="rep-relation" name="relation" value={representative.relation} onChange={handleRepChange} className="w-full input-class" />
                                                {errors.repRelation && <p className="text-red-500 text-xs mt-1">{errors.repRelation}</p>}
                                            </div>
                                        </div>
                                        <div>
                                            <label htmlFor="rep-mobile" className="text-sm font-medium">প্রতিনিধির মোবাইল নম্বর (বাংলাদেশ)</label>
                                            <input type="tel" id="rep-mobile" name="mobile" value={representative.mobile} onChange={handleRepChange} className="w-full input-class" />
                                            {errors.repMobile && <p className="text-red-500 text-xs mt-1">{errors.repMobile}</p>}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                     <h3 className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                                        ৩. পরিবারের সদস্য যোগ করুন (ঐচ্ছিক)
                                    </h3>
                                    {!showAddMemberForm && (
                                        <button type="button" onClick={() => setShowAddMemberForm(true)} className="w-full flex items-center justify-center p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-400 hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                                            <IconUserPlus className="w-6 h-6 mr-3" />
                                            <span className="font-semibold">পরিবারের সদস্য যোগ করতে এখানে ক্লিক করুন</span>
                                        </button>
                                    )}
                                     {showAddMemberForm && (
                                        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border dark:border-slate-700">
                                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                                                <div className="sm:col-span-2">
                                                    <label className="text-sm font-medium">নাম</label>
                                                    <input type="text" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} className="w-full input-class" />
                                                </div>
                                                <div>
                                                    <label className="text-sm font-medium">বয়স</label>
                                                    <input type="number" value={newMember.age} onChange={e => setNewMember({...newMember, age: e.target.value})} className="w-full input-class" />
                                                </div>
                                                <div>
                                                    <label className="text-sm font-medium">সম্পর্ক</label>
                                                    <input type="text" value={newMember.relation} onChange={e => setNewMember({...newMember, relation: e.target.value})} className="w-full input-class" />
                                                </div>
                                            </div>
                                            <div className="flex justify-end space-x-2 mt-4">
                                                <button type="button" onClick={() => setShowAddMemberForm(false)} className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300">বাতিল</button>
                                                <button type="button" onClick={handleAddMember} className="px-4 py-2 bg-primary-100 text-primary-700 font-semibold rounded-lg hover:bg-primary-200 flex items-center justify-center">
                                                    <IconUserPlus className="w-5 h-5 mr-2" /> যোগ করুন
                                                </button>
                                            </div>
                                        </div>
                                     )}

                                    {additionalMembers.length > 0 && (
                                        <ul className="mt-4 space-y-2">
                                            {additionalMembers.map((member, index) => (
                                                <li key={index} className="flex justify-between items-center p-2 bg-slate-100 dark:bg-slate-800 rounded-md">
                                                    <span>{member.name} ({member.age} বছর) - {member.relation}</span>
                                                    <button onClick={() => handleRemoveMember(index)} className="p-1 text-red-500 hover:bg-red-100 rounded-full"><IconXCircle className="w-5 h-5"/></button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </>
                            )}
                        </div>

                         <div>
                            <h3 className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                                ৪. প্রধান সমস্যা (যদি থাকে)
                            </h3>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border dark:border-slate-700">
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                    {chiefComplaintsList.map(complaint => (
                                        <label key={complaint} className="flex items-center p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700/60 cursor-pointer transition-colors">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 rounded border-slate-400 text-primary-600 focus:ring-primary-500"
                                                checked={selectedComplaints.includes(complaint)}
                                                onChange={() => handleComplaintToggle(complaint)}
                                            />
                                            <span className="ml-2 text-sm text-slate-800 dark:text-slate-200">{complaint}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="booking-reason" className="block text-lg font-medium text-slate-700 dark:text-slate-300">
                                ৫. বুকিংয়ের কারণ (ঐচ্ছিক)
                            </label>
                            <textarea id="booking-reason" name="booking-reason" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200" placeholder="আপনার পরিদর্শনের কারণ বা সমস্যার সংক্ষিপ্ত বিবরণ লিখুন..."></textarea>
                        </div>
                        
                        {patient?.missedAppointmentCount && patient.missedAppointmentCount > 0 && (
                            <div className="p-4 bg-amber-50 dark:bg-amber-900/50 rounded-lg border border-amber-300 dark:border-amber-700">
                                <h3 className="text-lg font-bold text-amber-800 dark:text-amber-200 flex items-center">
                                    <IconAlertTriangle className="w-6 h-6 mr-3"/>
                                    পূর্ববর্তী অ্যাপয়েন্টমেন্ট অনুপস্থিত
                                </h3>
                                <p className="text-sm text-amber-700 dark:text-amber-300 mt-2 mb-4">
                                    আমাদের রেকর্ডে দেখা যাচ্ছে আপনি পূর্বে ({patient.missedAppointmentCount} বার) অ্যাপয়েন্টমেন্টে অনুপস্থিত ছিলেন। অনুগ্রহ করে পুনরায় বুকিং করার কারণ উল্লেখ করুন।
                                </p>
                                <label htmlFor="reasonForRebooking" className="label-class">কারণ</label>
                                <textarea
                                    id="reasonForRebooking"
                                    rows={3}
                                    value={reasonForRebooking}
                                    onChange={(e) => setReasonForRebooking(e.target.value)}
                                    className="mt-1 shadow-sm focus:ring-primary-500 focus:border-primary-500 block w-full sm:text-sm border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200"
                                    placeholder="আপনার অনুপস্থিতির কারণ এখানে লিখুন..."
                                ></textarea>
                                {errors.reasonForRebooking && <p className="text-red-500 text-sm mt-1">{errors.reasonForRebooking}</p>}
                            </div>
                        )}

                        <div>
                            <h3 className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                                ৬. শর্তাবলী
                            </h3>
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border dark:border-slate-700 max-h-48 overflow-y-auto">
                                <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-sans">
                                    {termsAndConditions}
                                </pre>
                            </div>
                            <label className="flex items-center mt-4 p-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                    checked={agreedToTerms}
                                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                                />
                                <span className="ml-3 font-semibold text-slate-800 dark:text-slate-200">আমি সকল শর্তাবলী পড়েছি এবং সহমত পোষণ করছি।</span>
                            </label>
                             {errors.terms && <p className="text-red-500 text-sm mt-1">{errors.terms}</p>}
                        </div>

                        <div>
                            <button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed">
                                {isSubmitting ? (
                                    <>
                                        <IconSpinner className="w-6 h-6 mr-3" />
                                        বুকিং করা হচ্ছে...
                                    </>
                                ) : (
                                    'বুকিং নিশ্চিত করুন'
                                )}
                            </button>
                        </div>
                    </form>
            </div>
        </div>
    );
};

export default AppointmentBooking;