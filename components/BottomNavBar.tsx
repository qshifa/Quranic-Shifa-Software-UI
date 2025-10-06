import React, { useState, Fragment } from 'react';
import { View, UserRole } from '../types';
import { IconDashboard, IconCalendar, IconUsers, IconSettings, IconMenu, IconLogOut, IconCheckCircle, IconX, IconBarChart, IconUser, IconSun, IconMoon, IconFontSize, IconDollarSign, IconBox, IconShield, IconBookOpen } from './Icons';
import { useAppContext } from '../context/AppContext';

interface BottomNavBarProps {
    navigate: (view: View) => void;
    userRole: UserRole;
    currentView: View;
    handleLogout: () => void;
    toggleTheme: () => void;
    theme: string;
    toggleTextSize: () => void;
    textSize: string;
    onSelectPractitioner: (practitionerId: string) => void;
}

const NavButton: React.FC<{
    item: { view: View; label: string; icon: React.FC<{ className?: string }> };
    isActive: boolean;
    onClick: () => void;
}> = ({ item, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center flex-1 h-full transition-colors duration-200 group ${
            isActive ? 'text-[--color-primary-strong]' : 'text-[--text-muted] hover:text-[--color-primary]'
        }`}
    >
        <div className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors duration-200 ${isActive ? 'bg-[--color-primary-soft]' : ''}`}>
            <item.icon className="w-6 h-6 mb-1" />
            <span className={`text-xs font-bold`}>{item.label}</span>
        </div>
    </button>
);

const BottomNavBar: React.FC<BottomNavBarProps> = ({ navigate, userRole, currentView, handleLogout, toggleTheme, theme, toggleTextSize, textSize, onSelectPractitioner }) => {
    const [isMoreMenuOpen, setMoreMenuOpen] = useState(false);
    const { t, setLanguage, state } = useAppContext();
    const { language } = state;

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'bn' : 'en');
    };

    const navItemsConfig = {
        [UserRole.ADMIN]: [
            { view: View.ADMIN_DASHBOARD, label: t.dashboard, icon: IconDashboard },
            { view: View.APPOINTMENTS, label: t.appointments, icon: IconCalendar },
            { view: View.CHECKIN_VERIFICATION, label: t.checkIn, icon: IconCheckCircle },
            { view: View.PATIENT_MANAGEMENT, label: t.patients, icon: IconUsers },
        ],
        [UserRole.RECEPTIONIST]: [
            { view: View.RECEPTION_DASHBOARD, label: t.dashboard, icon: IconDashboard },
            { view: View.APPOINTMENTS, label: t.appointments, icon: IconCalendar },
            { view: View.CHECKIN_VERIFICATION, label: t.checkIn, icon: IconCheckCircle },
            { view: View.PATIENT_MANAGEMENT, label: t.patients, icon: IconUsers },
        ],
        [UserRole.ASSISTANT]: [
            { view: View.RECEPTION_DASHBOARD, label: t.dashboard, icon: IconDashboard },
            { view: View.APPOINTMENTS, label: t.appointments, icon: IconCalendar },
            { view: View.CHECKIN_VERIFICATION, label: t.checkIn, icon: IconCheckCircle },
            { view: View.PATIENT_MANAGEMENT, label: t.patients, icon: IconUsers },
        ],
        [UserRole.PRACTITIONER]: [
            { view: View.PRACTITIONER_DASHBOARD, label: t.dashboard, icon: IconDashboard },
        ],
         [UserRole.ACCOUNTANT]: [
            { view: View.FINANCE, label: t.finance, icon: IconDashboard },
            { view: View.REPORTS, label: t.reports, icon: IconBarChart },
        ],
        [UserRole.PATIENT]: [
            { view: View.PATIENT_DASHBOARD, label: t.dashboard, icon: IconDashboard },
            { view: View.APPOINTMENT_BOOKING, label: t.appointmentBooking, icon: IconCalendar },
            { view: View.PROFILE, label: t.myProfile, icon: IconUser },
        ],
    };

    const moreMenuItems = {
        [UserRole.ADMIN]: [
            { view: View.FINANCE, label: t.finance, icon: IconDollarSign },
            { view: View.INVENTORY, label: t.inventory, icon: IconBox },
            { view: View.REPORTS, label: t.reports, icon: IconBarChart },
            { view: View.SYSTEM_SETTINGS, label: t.settings, icon: IconSettings },
            { view: View.AUDIT_LOG, label: t.auditLog, icon: IconShield },
        ],
        [UserRole.RECEPTIONIST]: [],
        [UserRole.ASSISTANT]: [],
        [UserRole.PRACTITIONER]: [],
        [UserRole.ACCOUNTANT]: [],
        [UserRole.PATIENT]: [
            { view: View.EDUCATIONAL_CONTENT, label: t.educationalContent, icon: IconBookOpen },
        ],
    };

    const navItems = navItemsConfig[userRole] || [];
    const currentMoreMenuItems = moreMenuItems[userRole] || [];

    const handleProfileClick = () => {
        // A mock ID for the currently logged-in practitioner.
        // In a real app, this would come from user context/state.
        const currentPractitionerId = 'PR001'; 
        onSelectPractitioner(currentPractitionerId);
        setMoreMenuOpen(false);
    };

    return (
        <Fragment>
            <div className="md:hidden fixed bottom-4 left-4 right-4 z-30 h-20">
                <nav className="relative h-full bg-[--bg-card]/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-slate-400/20 dark:shadow-black/50 border border-white/50 dark:border-[--border-default]/50">
                    <div className="flex justify-around items-center h-full px-2">
                        {navItems.map((item, index) => (
                           <Fragment key={item.view}>
                             <NavButton item={item} isActive={currentView === item.view} onClick={() => navigate(item.view)} />
                             {index < navItems.length - 1 && <div className="w-px h-10 bg-[--border-default]/50 rounded-full"></div>}
                           </Fragment>
                        ))}
                        
                        {(navItems.length > 0) && (
                            <div className="w-px h-10 bg-[--border-default]/50 rounded-full"></div>
                        )}

                        <button
                            onClick={() => setMoreMenuOpen(true)}
                            className="flex flex-col items-center justify-center flex-1 h-full text-[--text-muted] hover:text-[--color-primary] transition-colors"
                        >
                           <div className="flex flex-col items-center justify-center p-2 rounded-xl">
                                <IconMenu className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">{t.more}</span>
                           </div>
                        </button>
                    </div>
                </nav>
            </div>

            {/* Mobile "More" Menu Slide-over */}
            <div 
                className={`md:hidden fixed inset-0 z-40 transition-all duration-300 ease-in-out ${isMoreMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                role="dialog" 
                aria-modal="true"
                aria-hidden={!isMoreMenuOpen}
            >
                {/* Backdrop */}
                <div 
                    className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${isMoreMenuOpen ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setMoreMenuOpen(false)}
                    aria-hidden="true"
                ></div>

                {/* Panel */}
                <div 
                    className={`fixed inset-y-0 right-0 w-full max-w-xs bg-[--bg-default]/80 backdrop-blur-xl p-6 shadow-xl transition-transform duration-300 ease-in-out flex flex-col ${isMoreMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
                >
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-lg font-bold text-[--text-heading]">{t.menu}</h2>
                        <button onClick={() => setMoreMenuOpen(false)} className="p-2 rounded-full text-[--text-muted] hover:bg-[--bg-soft]">
                            <IconX className="w-6 h-6" />
                            <span className="sr-only">{t.closeMenu}</span>
                        </button>
                    </div>
                    
                    <nav className="flex-grow flex flex-col">
                        <div className="flex-grow space-y-1">
                            {currentMoreMenuItems.map(item => (
                                <a href="#" key={item.view} onClick={(e) => {e.preventDefault(); navigate(item.view); setMoreMenuOpen(false);}} className="flex items-center p-3 rounded-lg text-[--text-default] hover:bg-[--bg-soft]">
                                    <item.icon className="w-6 h-6 mr-4 text-[--color-primary]"/>
                                    <span className="font-semibold text-base">{item.label}</span>
                                </a>
                            ))}

                            {userRole === UserRole.PRACTITIONER && (
                                <a href="#" onClick={(e) => { e.preventDefault(); handleProfileClick(); }} className="flex items-center p-3 rounded-lg text-[--text-default] hover:bg-[--bg-soft]">
                                    <IconUser className="w-6 h-6 mr-4 text-[--color-primary]"/>
                                    <span className="font-semibold text-base">{t.myProfile}</span>
                                </a>
                            )}

                            <div className="pt-4 mt-2 border-t border-[--border-default]">
                                <h3 className="px-3 pb-2 text-xs font-semibold uppercase text-[--text-muted]">{t.display}</h3>
                                <div className="space-y-1">
                                    {userRole === UserRole.PATIENT && (
                                        <button onClick={toggleLanguage} className="w-full flex items-center p-3 rounded-lg text-[--text-default] hover:bg-[--bg-soft]">
                                            <span className="w-6 h-6 mr-4 text-[--text-muted] font-bold">{language === 'bn' ? 'EN' : 'BN'}</span>
                                            <span className="font-semibold text-base">{language === 'bn' ? t.switchToEnglish : t.viewInBengali}</span>
                                        </button>
                                    )}
                                    <button onClick={toggleTheme} className="w-full flex items-center p-3 rounded-lg text-[--text-default] hover:bg-[--bg-soft]">
                                        {theme === 'light' ? <IconMoon className="w-6 h-6 mr-4 text-sky-400"/> : <IconSun className="w-6 h-6 mr-4 text-amber-500"/>}
                                        <span className="font-semibold text-base">{theme === 'light' ? t.darkTheme : t.lightTheme}</span>
                                    </button>
                                    <button onClick={toggleTextSize} className="w-full flex items-center p-3 rounded-lg text-[--text-default] hover:bg-[--bg-soft]">
                                        <IconFontSize className="w-6 h-6 mr-4 text-[--text-muted]"/>
                                        <span className="font-semibold text-base">{textSize === 'normal' ? t.fontLarge : t.fontNormal}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div className="pt-4 border-t border-[--border-default]">
                             <button onClick={handleLogout} className="w-full flex items-center p-3 rounded-lg text-[--color-danger-strong] hover:bg-[--color-danger-soft]">
                                <IconLogOut className="w-6 h-6 mr-4"/>
                                <span className="font-semibold text-base">{t.logout}</span>
                            </button>
                        </div>
                    </nav>
                </div>
            </div>
        </Fragment>
    );
};

export default BottomNavBar;