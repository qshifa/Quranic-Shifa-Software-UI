import React, { useState } from 'react';
import { View, User, UserRole } from '../types';
import { IconArrowLeft, IconSpinner, IconCheckCircle, IconEye, IconEyeOff } from '../components/Icons';

interface UserProfileEditProps {
    user: User;
    onUpdateUser: (updatedUser: User) => void;
    navigate: (view: View) => void;
}

const UserProfileEdit: React.FC<UserProfileEditProps> = ({ user, onUpdateUser, navigate }) => {
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email,
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleInfoSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setTimeout(() => { // Simulate API call
            onUpdateUser({ ...user, ...formData });
            setIsSubmitting(false);
            // In a real app, you'd show a toast message.
            navigate(getDashboardView(user.role)); // Go back to dashboard
        }, 1000);
    };

    const handlePasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Password change logic would go here. For now, it's a mock.
        console.log("Password change submitted for user:", user.id);
        alert("Password change functionality is not implemented in this demo.");
    };
    
    const getDashboardView = (role: User['role']): View => {
        switch (role) {
            case UserRole.ADMIN: return View.ADMIN_DASHBOARD;
            case UserRole.RECEPTIONIST:
            case UserRole.ASSISTANT:
                return View.RECEPTION_DASHBOARD;
            case UserRole.PRACTITIONER: return View.PRACTITIONER_DASHBOARD;
            case UserRole.ACCOUNTANT: return View.FINANCE;
            default: return View.LOGIN;
        }
    };

    return (
        <div>
            <div className="mb-6">
                <button onClick={() => navigate(getDashboardView(user.role))} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    ড্যাশবোর্ডে ফিরে যান
                </button>
            </div>
            <div className="max-w-2xl mx-auto space-y-8">
                {/* Profile Information */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <h2 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">
                        প্রোফাইল তথ্য
                    </h2>
                    <form onSubmit={handleInfoSubmit} className="p-6 space-y-4">
                        <div className="flex items-center gap-4">
                            <img src={`https://i.pravatar.cc/150?u=${user.role}`} alt={user.name} className="w-20 h-20 rounded-full"/>
                            <div>
                                <h3 className="text-lg font-bold">{user.name}</h3>
                                <p className="text-sm text-slate-500">{user.role}</p>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="name" className="label-class">পূর্ণ নাম</label>
                            <input type="text" id="name" name="name" value={formData.name} onChange={handleInfoChange} className="input-class mt-1"/>
                        </div>
                        <div>
                            <label htmlFor="email" className="label-class">ইমেইল</label>
                            <input type="email" id="email" name="email" value={formData.email} onChange={handleInfoChange} className="input-class mt-1"/>
                        </div>
                        <div className="text-right">
                             <button type="submit" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-end gap-2 disabled:bg-slate-400" disabled={isSubmitting}>
                                {isSubmitting ? <IconSpinner className="w-5 h-5" /> : <IconCheckCircle className="w-5 h-5" />}
                                {isSubmitting ? 'সংরক্ষণ করা হচ্ছে...' : 'তথ্য সংরক্ষণ করুন'}
                            </button>
                        </div>
                    </form>
                </div>
                {/* Change Password */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                     <h2 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">
                        পাসওয়ার্ড পরিবর্তন করুন
                    </h2>
                     <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
                        <div>
                            <label htmlFor="currentPassword" className="label-class">বর্তমান পাসওয়ার্ড</label>
                            <input type={showPassword ? 'text' : 'password'} id="currentPassword" name="currentPassword" value={passwordData.currentPassword} onChange={handlePasswordChange} className="input-class mt-1"/>
                        </div>
                        <div className="relative">
                            <label htmlFor="newPassword" className="label-class">নতুন পাসওয়ার্ড</label>
                            <input type={showPassword ? 'text' : 'password'} id="newPassword" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordChange} className="input-class mt-1"/>
                        </div>
                        <div className="relative">
                             <label htmlFor="confirmPassword" className="label-class">নতুন পাসওয়ার্ড নিশ্চিত করুন</label>
                            <input type={showPassword ? 'text' : 'password'} id="confirmPassword" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange} className="input-class mt-1"/>
                        </div>
                         <div className="flex justify-between items-center">
                            <label className="flex items-center text-sm">
                                <input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                                <span className="ml-2 text-slate-600 dark:text-slate-300">পাসওয়ার্ড দেখুন</span>
                            </label>
                            <button type="submit" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700">পাসওয়ার্ড পরিবর্তন করুন</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UserProfileEdit;
