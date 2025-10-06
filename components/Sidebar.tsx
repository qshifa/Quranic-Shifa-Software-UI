import React from 'react';
import { UserRole } from '../types';
import { IconDashboard, IconCalendar, IconUsers, IconDollarSign, IconBox, IconBarChart, IconSettings, IconCheckCircle, IconShield, IconFileText, IconBookOpen, IconUser } from './Icons';
import { useAppContext } from '../context/AppContext';

interface SidebarProps {
    navigate: (path: string) => void;
    userRole: UserRole;
    location: { pathname: string };
    softwareLogoUrl?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ navigate, userRole, location, softwareLogoUrl }) => {
    const { t, hasPermission } = useAppContext();

    const allNavItems = [
        // Patient
        { path: '/patient-dashboard', label: t.dashboard, icon: IconDashboard, roles: [UserRole.PATIENT] },
        { path: '/book-appointment', label: t.appointmentBooking, icon: IconCalendar, roles: [UserRole.PATIENT] },
        { path: '/profile', label: t.myProfile, icon: IconUser, roles: [UserRole.PATIENT] },
        { path: '/educational-content', label: t.educationalContent, icon: IconBookOpen, roles: [UserRole.PATIENT] },
        
        // Dashboards
        { path: '/admin-dashboard', label: t.dashboard, icon: IconDashboard, roles: [UserRole.ADMIN] },
        { path: '/reception-dashboard', label: t.dashboard, icon: IconDashboard, roles: [UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { path: '/practitioner-dashboard', label: t.dashboard, icon: IconDashboard, roles: [UserRole.PRACTITIONER] },
        
        // Admin & Receptionist
        { path: '/appointments', label: t.appointments, icon: IconCalendar, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { path: '/verify', label: t.checkIn, icon: IconCheckCircle, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { path: '/patients', label: t.patients, icon: IconUsers, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        
        // Practitioner (Placeholder, main actions are on dashboard)
        
        // Admin & Accountant
        { path: '/finance', label: t.finance, icon: IconDollarSign, roles: [UserRole.ADMIN, UserRole.ACCOUNTANT], permission: 'acceptPayment' },
        
        // Admin & Accountant (Reports)
        { path: '/reports', label: t.reports, icon: IconBarChart, roles: [UserRole.ADMIN, UserRole.ACCOUNTANT], permission: 'accessReports' },

        // Admin Only
        { path: '/inventory', label: t.inventory, icon: IconBox, roles: [UserRole.ADMIN] },
        { path: '/settings', label: t.settings, icon: IconSettings, roles: [UserRole.ADMIN], permission: 'accessSystemSettings' },
        { path: '/audit-log', label: t.auditLog, icon: IconShield, roles: [UserRole.ADMIN], permission: 'accessSystemSettings' },
    ];

    const navItems = allNavItems.filter(item => {
        if (!item.roles.includes(userRole)) return false;
        if (item.permission && !hasPermission(item.permission as any)) return false;
        return true;
    });

    return (
        <aside className="hidden md:block w-64 bg-[--bg-card]/60 backdrop-blur-2xl border-r border-[--border-default]/80 flex-shrink-0 fixed h-full z-30">
            <div className="flex items-center justify-center h-16 border-b border-[--border-default]/80 px-4">
                 {softwareLogoUrl ? (
                    <img src={softwareLogoUrl} alt="Logo" className="h-10 max-w-full object-contain" />
                ) : (
                    <h1 className="text-2xl font-bold text-[--color-primary]">{t.shifaERP}</h1>
                )}
            </div>
            <nav className="mt-4">
                <ul>
                    {navItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <li key={item.path} className="px-4 py-1">
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        navigate(item.path);
                                    }}
                                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-[--color-primary-soft] text-[--color-primary-strong] font-semibold' : 'text-[--text-default] hover:bg-[--bg-soft]'}`}
                                >
                                    <item.icon className="w-5 h-5 mr-3" />
                                    <span>{item.label}</span>
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;