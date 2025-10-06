
import React, { useMemo } from 'react';
import { Appointment } from '../types';
import { IconDollarSign } from '../components/Icons';

interface FinanceProps {
    appointments: Appointment[];
    onAcceptPayment: (appointmentId: string) => void;
}

const Finance: React.FC<FinanceProps> = ({ appointments, onAcceptPayment }) => {

    const pendingPayments = useMemo(() => {
        return appointments
            .filter(app => (app.status === 'Checked-in' || app.status === 'Completed') && (app.paymentStatus === 'Pending' || app.paymentStatus === 'Partial'))
            .sort((a, b) => (a.serialNumber ?? Infinity) - (b.serialNumber ?? Infinity));
    }, [appointments]);


    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">পেমেন্ট গ্রহণ</h1>
            
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b dark:border-slate-800">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">পেন্ডিং পেমেন্টসমূহ</h2>
                    <div className="flex items-center text-lg font-semibold text-primary-700 dark:text-primary-300">
                        <IconDollarSign className="w-6 h-6 mr-2" />
                        <span>সকল বকেয়া পেমেন্ট</span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">সিরিয়াল নং</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">রোগীর নাম</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">পরিমাণ</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                           {pendingPayments.length > 0 ? (
                               pendingPayments.map(app => (
                                    <tr key={app.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-lg font-bold text-primary-600 dark:text-primary-400">
                                                {app.serialNumber || 'N/A'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-slate-900 dark:text-white">{app.patientName}</div>
                                            <div className="text-sm text-slate-500 dark:text-slate-400">{app.patientId}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-white">
                                            ৳{((app.consultationFee || 0) + (app.treatmentFee || 0)).toLocaleString('bn-BD')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button 
                                                onClick={() => onAcceptPayment(app.id)}
                                                className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 transition-colors"
                                            >
                                                পেমেন্ট গ্রহণ করুন
                                            </button>
                                        </td>
                                    </tr>
                               ))
                           ) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                        কোনো পেন্ডিং পেমেন্ট নেই।
                                    </td>
                                </tr>
                           )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Finance;