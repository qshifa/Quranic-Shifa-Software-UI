import React, { useMemo } from 'react';
import { InventoryItem } from '../types';
import { IconBox, IconSearch } from '../components/Icons';

interface InventoryProps {
    inventoryItems: InventoryItem[];
}

const getStatusChip = (status: InventoryItem['status']) => {
    const baseClasses = "px-2.5 py-1 text-xs font-semibold rounded-full inline-block";
    switch (status) {
        case 'In Stock': return <span className={`${baseClasses} bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300`}>স্টকে আছে</span>;
        case 'Low Stock': return <span className={`${baseClasses} bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300`}>স্টক কম</span>;
        case 'Out of Stock': return <span className={`${baseClasses} bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300`}>স্টক নেই</span>;
        default: return null;
    }
};

const Inventory: React.FC<InventoryProps> = ({ inventoryItems }) => {
    
    const lowStockCount = useMemo(() => inventoryItems.filter(item => item.status === 'Low Stock').length, [inventoryItems]);
    const outOfStockCount = useMemo(() => inventoryItems.filter(item => item.status === 'Out of Stock').length, [inventoryItems]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">ইনভেন্টরি ম্যানেজমেন্ট</h1>
            
            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center">
                    <div className="p-3 bg-blue-100 dark:bg-blue-500/20 rounded-full mr-4">
                        <IconBox className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">মোট আইটেম</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{inventoryItems.length}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center">
                    <div className="p-3 bg-amber-100 dark:bg-amber-500/20 rounded-full mr-4">
                        <IconBox className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">কম স্টক আইটেম</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{lowStockCount}</p>
                    </div>
                </div>
                 <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center">
                    <div className="p-3 bg-rose-100 dark:bg-rose-500/20 rounded-full mr-4">
                        <IconBox className="w-6 h-6 text-rose-600 dark:text-rose-400" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">স্টক নেই</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{outOfStockCount}</p>
                    </div>
                </div>
            </div>

            {/* Inventory List */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                 <div className="flex flex-col md:flex-row justify-between items-center p-4 sm:p-6 border-b dark:border-slate-800 gap-4">
                    <div className="relative w-full md:w-auto flex-1">
                         <label htmlFor="search-inventory" className="sr-only">ইনভেন্টরি খুঁজুন</label>
                         <input
                            type="text"
                            id="search-inventory"
                            placeholder="আইটেম খুঁজুন..."
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                         />
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <IconSearch className="h-5 w-5 text-slate-400" />
                         </div>
                     </div>
                    <button className="px-4 py-2 w-full md:w-auto bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 transition-colors">
                        নতুন আইটেম যোগ করুন
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">আইটেমের নাম</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">স্টক পরিমাণ</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">স্ট্যাটাস</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                           {inventoryItems.map(item => (
                                <tr key={item.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-slate-900 dark:text-white">{item.name}</div>
                                        <div className="text-sm text-slate-500 dark:text-slate-400">ID: {item.id}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{item.stock}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{getStatusChip(item.status)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-200">ইডিট</button>
                                    </td>
                                </tr>
                           ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Inventory;