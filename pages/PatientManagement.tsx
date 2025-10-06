import React, { useState, useMemo, useEffect } from 'react';
import { Patient, Appointment } from '../types';
import { IconSearch, IconCheckCircle, IconXCircle, IconUserPlus, IconSpinner, IconDownload, IconFileText, IconEdit, IconStar } from '../components/Icons';
import { ToastType } from '../components/Toast';

interface PatientManagementProps {
    patients: Patient[];
    appointments: Appointment[];
    onSelectPatient: (patientId: string) => void;
    onUpdateAppointmentStatus: (appointmentId: string, status: Appointment['status']) => void;
    onAddNewPatient: () => void;
    onEditPatient: (patientId: string) => void;
    onSpecialCheckIn: (patientId: string) => void;
    showToast: (message: string, type: ToastType) => void;
}

const PATIENTS_PER_PAGE = 5; // Set to a smaller number to demonstrate pagination

const PatientManagement: React.FC<PatientManagementProps> = ({ patients, appointments, onSelectPatient, onUpdateAppointmentStatus, onAddNewPatient, onEditPatient, onSpecialCheckIn, showToast }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'All' | 'Verified' | 'Not Verified'>('All');
    const [filterCountry, setFilterCountry] = useState<'All' | 'Bangladesh' | 'Abroad'>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [filteredPatientsList, setFilteredPatientsList] = useState<(Patient & { isVerifiedForDisplay: boolean; canBeVerified: boolean; })[]>([]);

    const patientsWithStatus = useMemo(() => {
        return patients.map(patient => {
            const isVerifiedForDisplay = appointments.some(app => 
                app.patientId === patient.id && 
                (app.status === 'Verified' || app.status === 'Checked-in' || app.status === 'Completed')
            );
            const canBeVerified = appointments.some(app =>
                app.patientId === patient.id &&
                (app.status === 'Pending' || app.status === 'Confirmed')
            );
            return { ...patient, isVerifiedForDisplay, canBeVerified };
        });
    }, [patients, appointments]);

    useEffect(() => {
        setIsLoading(true);
        const timer = setTimeout(() => {
            const result = patientsWithStatus.filter(patient => {
                const lowerCaseSearchTerm = searchTerm.toLowerCase();
                const matchesSearch = searchTerm === '' || 
                    patient.name.toLowerCase().includes(lowerCaseSearchTerm) || 
                    patient.id.toLowerCase().includes(lowerCaseSearchTerm) ||
                    patient.mobile.includes(searchTerm);
                
                const matchesCountry = filterCountry === 'All' || patient.country === filterCountry;
                
                const matchesStatus = filterStatus === 'All' ||
                    (filterStatus === 'Verified' && patient.isVerifiedForDisplay) ||
                    (filterStatus === 'Not Verified' && !patient.isVerifiedForDisplay);

                return matchesSearch && matchesCountry && matchesStatus;
            });
            setFilteredPatientsList(result);
            setIsLoading(false);
        }, 400);

        return () => clearTimeout(timer);
    }, [patientsWithStatus, searchTerm, filterStatus, filterCountry]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterStatus, filterCountry]);

    // Pagination logic
    const totalPages = Math.ceil(filteredPatientsList.length / PATIENTS_PER_PAGE);
    const paginatedPatients = useMemo(() => {
        return filteredPatientsList.slice(
            (currentPage - 1) * PATIENTS_PER_PAGE,
            currentPage * PATIENTS_PER_PAGE
        );
    }, [filteredPatientsList, currentPage]);

    const handleVerifyPatient = (patientId: string) => {
        // Find the most recent, unverified appointment for this patient
        const appointmentToVerify = appointments
            .filter(app => app.patientId === patientId && (app.status === 'Pending' || app.status === 'Confirmed'))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

        if (appointmentToVerify) {
            onUpdateAppointmentStatus(appointmentToVerify.id, 'Verified');
        } else {
            showToast('এই রোগীর ভেরিফাই করার জন্য কোনো পেন্ডিং বা কনফার্মড অ্যাপয়েন্টমেন্ট নেই।', 'warning');
        }
    };

    const handleExportCSV = () => {
        const csvHeaders = ['"Patient Name"', '"Patient ID"', '"Mobile"', '"Address"'];
        
        const escapeCsvCell = (cellData: string) => {
            const cell = String(cellData || '');
            if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
                return `"${cell.replace(/"/g, '""')}"`;
            }
            return cell;
        };

        const csvRows = filteredPatientsList.map(p => 
            [
                escapeCsvCell(p.name),
                escapeCsvCell(p.id),
                escapeCsvCell(p.mobile),
                escapeCsvCell(p.address)
            ].join(',')
        );

        const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');

        const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // Add BOM for Excel compatibility
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'patient-list.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };
    
    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">রোগী ব্যবস্থাপনা</h1>

            {/* Search Bar */}
            <div className="mb-4 relative">
                <label htmlFor="search-patient" className="sr-only">রোগী খুঁজুন</label>
                <input
                    type="text"
                    id="search-patient"
                    placeholder="রোগীর নাম, আইডি বা মোবাইল দিয়ে খুঁজুন..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IconSearch className="h-5 w-5 text-slate-400" />
                </div>
            </div>
            
            {/* Filters & Add button */}
            <div className="mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                    <div className="w-full md:w-auto md:min-w-[200px]">
                        <label htmlFor="filter-status" className="sr-only">ভেরিফিকেশন স্ট্যাটাস</label>
                        <select
                            id="filter-status"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as 'All' | 'Verified' | 'Not Verified')}
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                            <option value="All">সকল রোগী</option>
                            <option value="Verified">ভেরিফাইড</option>
                            <option value="Not Verified">ভেরিফাইড নয়</option>
                        </select>
                    </div>
                    <div className="w-full md:w-auto md:min-w-[200px]">
                        <label htmlFor="filter-country" className="sr-only">দেশ</label>
                        <select
                            id="filter-country"
                            value={filterCountry}
                            onChange={(e) => setFilterCountry(e.target.value as 'All' | 'Bangladesh' | 'Abroad')}
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        >
                            <option value="All">সকল দেশ</option>
                            <option value="Bangladesh">বাংলাদেশ</option>
                            <option value="Abroad">বিদেশ</option>
                        </select>
                    </div>
                </div>
                <div className="w-full md:w-auto flex-shrink-0 flex flex-col sm:flex-row gap-2">
                     <button
                        onClick={handleExportCSV}
                        className="w-full sm:w-auto px-5 py-2 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition-colors flex items-center justify-center whitespace-nowrap"
                    >
                        <IconDownload className="w-5 h-5 mr-2" />
                        CSV এক্সপোর্ট করুন
                    </button>
                     <button
                        onClick={onAddNewPatient}
                        className="w-full md:w-auto px-5 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center whitespace-nowrap"
                    >
                        <IconUserPlus className="w-5 h-5 mr-2" />
                        নতুন রোগী যোগ করুন
                    </button>
                </div>
            </div>

            {/* Patients Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">রোগীর নাম</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">রোগীর আইডি</th>
                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">ভেরিফিকেশন স্ট্যাটাস</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">বয়স ও লিঙ্গ</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">মোবাইল</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-12">
                                        <div className="flex justify-center items-center">
                                            <IconSpinner className="w-8 h-8 text-primary-600"/>
                                            <span className="ml-3 text-slate-500 dark:text-slate-400">রোগী লোড হচ্ছে...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedPatients.length > 0 ? (
                                paginatedPatients.map(patient => (
                                    <tr key={patient.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button onClick={() => onSelectPatient(patient.id)} className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline text-left">
                                              {patient.name}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                            {patient.id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center justify-center">
                                                {patient.isVerifiedForDisplay ? (
                                                    <IconCheckCircle className="w-5 h-5 text-green-500 dark:text-green-400" />
                                                ) : (
                                                    <IconXCircle className="w-5 h-5 text-red-500 dark:text-red-400" />
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                            <div>{patient.age} বছর</div>
                                            <div>{patient.gender === 'Male' ? 'পুরুষ' : patient.gender === 'Female' ? 'মহিলা' : 'অন্যান্য'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                            {patient.mobile}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end items-center space-x-2">
                                                <button
                                                    onClick={() => onSpecialCheckIn(patient.id)}
                                                    className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm bg-primary-600 hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 text-white"
                                                    title="বিশেষ অনুমোদন চেক-ইন"
                                                >
                                                    <IconStar className="w-4 h-4"/> অনুমোদন
                                                </button>
                                                 <button onClick={() => onSelectPatient(patient.id)} className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700">
                                                    <IconFileText className="w-4 h-4"/> বিস্তারিত
                                                </button>
                                                <button onClick={() => onEditPatient(patient.id)} className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-800/60">
                                                    <IconEdit className="w-4 h-4"/> ইডিট
                                                </button>
                                                <button
                                                    onClick={() => handleVerifyPatient(patient.id)}
                                                    disabled={!patient.canBeVerified}
                                                    className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
                                                >
                                                    <IconCheckCircle className="w-4 h-4"/> ভেরিফাই
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                        কোনো রোগী পাওয়া যায়নি।
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* Pagination Controls */}
                {totalPages > 1 && (
                     <div className="flex items-center justify-between px-6 py-3 bg-white dark:bg-slate-900 border-t dark:border-slate-800">
                        <span className="text-sm text-slate-700 dark:text-slate-400">
                            পৃষ্ঠা {currentPage} / {totalPages}
                        </span>
                        <div className="inline-flex items-center -space-x-px">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 ml-0 leading-tight text-slate-500 bg-white border border-slate-300 rounded-l-lg hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                পূর্ববর্তী
                            </button>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 leading-tight text-slate-500 bg-white border border-slate-300 rounded-r-lg hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                পরবর্তী
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientManagement;