import React, { useState } from 'react';
import { IconBell, IconSun, IconMoon, IconLogOut, IconFontSize } from './Icons';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';

interface TopbarProps {
    toggleTheme: () => void;
    theme: string;
    handleLogout: () => void;
    toggleTextSize: () => void;
    textSize: string;
    onProfileClick: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ toggleTheme, theme, handleLogout, toggleTextSize, textSize, onProfileClick }) => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const { state, setLanguage, t } = useAppContext();
    const { currentUserRole, patients, users, language } = state;

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'bn' : 'en');
    };

    let userName = 'User';
    let userAvatar = 'https://i.pravatar.cc/150';
    let panelTitle = t.dashboard;

    if (currentUserRole === UserRole.PATIENT) {
        // In a real app, this would be the logged-in patient. Using mock for now.
        const currentPatient = patients.find(p => p.id === 'P00123'); 
        if (currentPatient) {
            userName = currentPatient.name;
            userAvatar = currentPatient.profilePictureUrl;
            panelTitle = t.patientDashboard;
        }
    } else {
        // This is a simplification; a real app would have a dedicated 'currentUser' object.
        const user = users.find(u => u.role === currentUserRole);
        if (user) {
            userName = user.name;
            userAvatar = `https://i.pravatar.cc/150?u=${currentUserRole}`; // Use role for unique mock avatar
        }

        const roleTitles: { [key in UserRole]?: string } = {
            [UserRole.ADMIN]: `${t.roleAdmin} Panel`,
            [UserRole.RECEPTIONIST]: `${t.roleReceptionist} Panel`,
            [UserRole.PRACTITIONER]: `${t.rolePractitioner} Panel`,
            [UserRole.ACCOUNTANT]: `${t.roleAccountant} Panel`,
            [UserRole.ASSISTANT]: `${t.roleAssistant} Panel`,
        };
        panelTitle = currentUserRole ? roleTitles[currentUserRole] || t.dashboard : t.dashboard;
    }

    return (
        <header className="hidden md:flex relative z-10 items-center justify-between h-16 bg-[--bg-card]/50 backdrop-blur-lg border-b border-[--border-default]/80 px-4 sm:px-6 flex-shrink-0">
            <div className="flex items-center">
                <h1 className="text-xl font-semibold text-[--text-heading]">{panelTitle}</h1>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
                <button
                    onClick={toggleLanguage}
                    className="p-2 rounded-full text-[--text-muted] hover:bg-[--bg-soft] transition-transform hover:scale-110 font-semibold"
                    aria-label="Toggle language"
                >
                    {language === 'bn' ? 'EN' : 'বাংলা'}
                </button>
                <button 
                    onClick={toggleTextSize} 
                    className="p-2 rounded-full text-[--text-muted] hover:bg-[--bg-soft] transition-transform hover:scale-110"
                    title={textSize === 'normal' ? t.fontLarge : t.fontNormal}
                    aria-label="Toggle text size"
                >
                    <IconFontSize className="w-6 h-6" />
                </button>
                <button 
                    onClick={toggleTheme} 
                    className="p-2 rounded-full text-[--text-muted] hover:bg-[--bg-soft] transition-transform hover:scale-110"
                    aria-label="Toggle theme"
                    title={theme === 'light' ? t.darkTheme : t.lightTheme}
                >
                    {theme === 'light' ? <IconMoon className="w-6 h-6" /> : <IconSun className="w-6 h-6" />}
                </button>
                
                {/* Notifications */}
                <div className="relative">
                     <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="relative p-2 rounded-full text-[--text-muted] hover:bg-[--bg-soft] transition-transform hover:scale-110">
                        <IconBell className="w-6 h-6" />
                        <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white dark:border-[--bg-card]"></span>
                    </button>
                    {notificationsOpen && (
                        <div className="absolute right-0 w-80 mt-2 py-2 bg-[--bg-card] rounded-lg shadow-xl border border-[--border-default]" onMouseLeave={() => setNotificationsOpen(false)}>
                            <div className="px-4 py-2 text-sm font-semibold text-[--text-heading]">Notifications</div>
                            <div className="divide-y divide-[--border-default]">
                                <a href="#" className="block px-4 py-3 text-sm text-[--text-default] hover:bg-[--bg-soft]">New appointment request received.</a>
                                <a href="#" className="block px-4 py-3 text-sm text-[--text-default] hover:bg-[--bg-soft]">Patient #123 has checked in.</a>
                            </div>
                        </div>
                    )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                    <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-2">
                        <img className="h-9 w-9 rounded-full object-cover ring-2 ring-offset-2 ring-offset-[--bg-card] ring-[--color-primary]" src={userAvatar} alt="User avatar" />
                        <span className="hidden sm:block font-medium text-[--text-heading]">{userName}</span>
                    </button>
                    {dropdownOpen && (
                        <div className="absolute right-0 w-48 mt-2 py-2 bg-[--bg-card] rounded-lg shadow-xl border border-[--border-default]" onMouseLeave={() => setDropdownOpen(false)}>
                            <button onClick={() => { onProfileClick(); setDropdownOpen(false); }} className="w-full text-left block px-4 py-2 text-sm text-[--text-default] hover:bg-[--bg-soft]">
                                {t.myProfile}
                            </button>
                            <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-[--text-default] hover:bg-[--bg-soft]">
                                <IconLogOut className="w-4 h-4 mr-2" />
                                {t.logout}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Topbar;