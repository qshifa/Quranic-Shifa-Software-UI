import React, { useState, useMemo, useEffect } from 'react';
import { AuditLogEntry } from '../types';
import { IconSearch, IconSpinner } from '../components/Icons';

interface AuditLogProps {
    logs: AuditLogEntry[];
}

const LOGS_PER_PAGE = 10;

const AuditLog: React.FC<AuditLogProps> = ({ logs }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [paginatedLogs, setPaginatedLogs] = useState<AuditLogEntry[]>([]);
    const [totalPages, setTotalPages] = useState(0);
    
    useEffect(() => {
        setIsLoading(true);
        const timer = setTimeout(() => {
            const filtered = logs
                .filter(log => {
                    const logDate = new Date(log.timestamp);
                    logDate.setHours(0, 0, 0, 0);

                    const filterDateObj = filterDate ? new Date(filterDate) : null;
                    if (filterDateObj) {
                        filterDateObj.setMinutes(filterDateObj.getMinutes() + filterDateObj.getTimezoneOffset());
                        filterDateObj.setHours(0, 0, 0, 0);
                    }

                    const matchesDate = !filterDate || (filterDateObj && logDate.getTime() === filterDateObj.getTime());
                    const matchesSearch = searchTerm === '' ||
                        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        log.details.toLowerCase().includes(searchTerm.toLowerCase());
                    
                    return matchesDate && matchesSearch;
                })
                .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
            
            setTotalPages(Math.ceil(filtered.length / LOGS_PER_PAGE));
            setPaginatedLogs(filtered.slice((currentPage - 1) * LOGS_PER_PAGE, currentPage * LOGS_PER_PAGE));
            setIsLoading(false);
        }, 400);

        return () => clearTimeout(timer);
    }, [logs, searchTerm, filterDate, currentPage]);

    // Reset page on filter change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterDate]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">অডিট লগ</h1>
            
            {/* Filters */}
            <div className="mb-6 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <label htmlFor="search-log" className="sr-only">লগ খুঁজুন</label>
                    <input
                        type="text"
                        id="search-log"
                        placeholder="ব্যবহারকারী, অ্যাকশন বা বিবরণ দিয়ে খুঁজুন..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <IconSearch className="h-5 w-5 text-slate-400" />
                    </div>
                </div>
                <div className="flex-1">
                     <label htmlFor="filter-date" className="sr-only">তারিখ</label>
                     <input
                        type="date"
                        id="filter-date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                     />
                </div>
            </div>

            {/* Logs Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">সময় ও তারিখ</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">ব্যবহারকারী</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">বিবরণ</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                             {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-12">
                                        <div className="flex justify-center items-center">
                                            <IconSpinner className="w-8 h-8 text-primary-600"/>
                                            <span className="ml-3 text-slate-500 dark:text-slate-400">লগ লোড হচ্ছে...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedLogs.length > 0 ? (
                                paginatedLogs.map(log => (
                                    <tr key={log.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                            <div>{new Intl.DateTimeFormat('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(log.timestamp))}</div>
                                            <div>{new Intl.DateTimeFormat('bn-BD', { hour: 'numeric', minute: 'numeric', second: 'numeric' }).format(new Date(log.timestamp))}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">{log.user}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{log.action}</td>
                                        <td className="px-6 py-4 whitespace-normal text-sm text-slate-500 dark:text-slate-400">{log.details}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                        কোনো লগ পাওয়া যায়নি।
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

export default AuditLog;