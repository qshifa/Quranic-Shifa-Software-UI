import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { IconSpinner } from './Icons';

interface UserEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: (Omit<User, 'id'> & { password?: string }) | User) => Promise<void>;
  userToEdit?: User | null;
  onResetPassword?: (userId: string) => void;
}

const UserEditModal: React.FC<UserEditModalProps> = ({ isOpen, onClose, onSave, userToEdit, onResetPassword }) => {
    const isEditMode = !!userToEdit;
    
    const getInitialFormState = () => ({
        name: userToEdit?.name || '',
        email: userToEdit?.email || '',
        role: userToEdit?.role || UserRole.RECEPTIONIST,
        status: userToEdit?.status || ('Active' as 'Active' | 'Inactive'),
        password: '',
    });

    const [formData, setFormData] = useState(getInitialFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData(getInitialFormState());
        }
    }, [userToEdit, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as any }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isEditMode && userToEdit) {
                const { password, ...userData } = formData;
                await onSave({ ...userToEdit, ...userData });
            } else {
                await onSave(formData);
            }
            onClose();
        } catch (error) {
            // The parent component is responsible for showing the error toast.
            // We just need to stop the loading indicator here.
            console.error("Failed to save user:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePasswordReset = () => {
        if (onResetPassword && userToEdit) {
            onResetPassword(userToEdit.id);
            onClose();
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm" aria-modal="true" role="dialog">
            <div className="bg-[--bg-card] rounded-lg shadow-xl p-6 w-full max-w-md mx-4 transform transition-all animate-fade-in-up">
                <div className="flex justify-between items-center pb-3 border-b border-[--border-default]">
                    <h3 className="text-xl font-semibold text-[--text-heading]">{isEditMode ? 'ব্যবহারকারী সম্পাদনা করুন' : 'নতুন ব্যবহারকারী যোগ করুন'}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-[--text-muted] hover:bg-[--bg-soft] focus:outline-none" aria-label="Close modal">
                        &times;
                    </button>
                </div>
                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="user-name" className="label-class">পূর্ণ নাম</label>
                        <input type="text" id="user-name" name="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full input-class" required />
                    </div>
                    <div>
                        <label htmlFor="user-email" className="label-class">ইমেইল</label>
                        <input type="email" id="user-email" name="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full input-class" required />
                    </div>
                    {!isEditMode && (
                        <div>
                            <label htmlFor="user-password" className="label-class">পাসওয়ার্ড</label>
                            <input type="password" id="user-password" name="password" value={formData.password} onChange={handleChange} className="mt-1 block w-full input-class" required />
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="user-role" className="label-class">ভূমিকা (Role)</label>
                            <select id="user-role" name="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full input-class">
                                <option value={UserRole.PATIENT}>Patient</option>
                                <option value={UserRole.RECEPTIONIST}>Receptionist</option>
                                <option value={UserRole.PRACTITIONER}>Practitioner</option>
                                <option value={UserRole.ACCOUNTANT}>Accountant</option>
                                <option value={UserRole.ASSISTANT}>Assistant</option>
                                <option value={UserRole.ADMIN}>Admin</option>
                            </select>
                        </div>
                         <div>
                            <label htmlFor="user-status" className="label-class">স্ট্যাটাস</label>
                            <select id="user-status" name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full input-class">
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="pt-4 flex justify-between items-center">
                        <div>
                        {isEditMode && onResetPassword && (
                            <button type="button" onClick={handlePasswordReset} className="px-4 py-2 text-sm bg-[--color-warning-soft] text-[--color-warning-text] font-semibold rounded-lg hover:opacity-80 transition-opacity">
                                পাসওয়ার্ড রিসেট করুন
                            </button>
                        )}
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-[--bg-soft] text-[--text-heading] font-semibold rounded-lg hover:opacity-80 transition-opacity">বাতিল</button>
                            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-[--color-primary] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:bg-[--text-muted] flex items-center">
                                {isSubmitting && <IconSpinner className="w-4 h-4 mr-2"/>}
                                {isSubmitting ? (isEditMode ? 'সংরক্ষণ করা হচ্ছে...' : 'তৈরি করা হচ্ছে...') : (isEditMode ? 'সংরক্ষণ করুন' : 'ব্যবহারকারী তৈরি করুন')}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
             <style>{`
                @keyframes fade-in-up {
                  0% { opacity: 0; transform: translateY(20px) scale(0.95); }
                  100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in-up {
                  animation: fade-in-up 0.3s ease-out forwards;
                }
             `}</style>
        </div>
    );
};

export default UserEditModal;
