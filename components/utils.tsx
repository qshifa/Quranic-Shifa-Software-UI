import React from 'react';
import { Appointment } from '../types';
import { TranslationKeys } from '../lib/translations';

// FIX: Changed function to accept translation object 't' as a parameter.
// This prevents incorrect hook usage in a non-component function.
export const getStatusChip = (status: Appointment['status'], t: TranslationKeys) => {
    const baseClasses = "px-2.5 py-1 text-xs font-semibold rounded-full inline-block";
    switch (status) {
        case 'Confirmed': return <span className={`${baseClasses} bg-[--color-success-soft] text-[--color-success-text]`}>{t.statusConfirmed}</span>;
        case 'Pending': return <span className={`${baseClasses} bg-[--color-warning-soft] text-[--color-warning-text]`}>{t.statusPending}</span>;
        case 'Verified': return <span className={`${baseClasses} bg-[--color-primary-soft] text-[--color-primary-text]`}>{t.statusVerified}</span>;
        case 'Checked-in': return <span className={`${baseClasses} bg-[--color-primary-soft] text-[--color-primary-text]`}>{t.statusCheckedIn}</span>;
        case 'In Progress': return <span className={`${baseClasses} bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300 animate-pulse`}>{t.statusInProgress}</span>; // Violet has no semantic variable yet, keeping for now.
        case 'Completed': return <span className={`${baseClasses} bg-[--bg-soft] text-[--text-heading]`}>{t.statusCompleted}</span>;
        case 'Cancelled': return <span className={`${baseClasses} bg-[--color-danger-soft] text-[--color-danger-text]`}>{t.statusCancelled}</span>;
        default: return null;
    }
};