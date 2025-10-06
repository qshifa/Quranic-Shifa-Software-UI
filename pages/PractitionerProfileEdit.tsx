import React, { useState, useRef } from 'react';
// FIX: Removed 'View' from import as it does not exist in types.ts and navigation is path-based.
import { Practitioner } from '../types';
import { IconArrowLeft, IconSpinner, IconCheckCircle, IconCamera } from '../components/Icons';
import { useAppContext } from '../context/AppContext';

interface PractitionerProfileEditProps {
    practitioner: Practitioner;
    onUpdatePractitioner: (updatedPractitioner: Practitioner) => void;
    // FIX: Changed navigate prop type to accept a string path.
    navigate: (path: string) => void;
}

const PractitionerProfileEdit: React.FC<PractitionerProfileEditProps> = ({ practitioner, onUpdatePractitioner, navigate }) => {
    const { t } = useAppContext();
    const [formData, setFormData] = useState({
        name: practitioner.name,
        specialty: practitioner.specialty,
        email: practitioner.email,
        phone: practitioner.phone,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [profileImage, setProfileImage] = useState<string | null>(practitioner.profilePictureUrl);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setTimeout(() => { // Simulate API call
            onUpdatePractitioner({ ...practitioner, ...formData, profilePictureUrl: profileImage || practitioner.profilePictureUrl });
            setIsSubmitting(false);
            // FIX: Changed navigation to use a string path.
            navigate('/practitioner-dashboard');
        }, 1000);
    };

    const handleImageClick = () => fileInputRef.current?.click();
    const processFile = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfileImage(reader.result as string);
                setUploadSuccess(true);
                setTimeout(() => setUploadSuccess(false), 3000);
            };
            reader.readAsDataURL(file);
        }
    };
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => e.target.files && processFile(e.target.files[0]);
    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(true); };
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); setIsDragging(false); };
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); e.stopPropagation(); };
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) processFile(file);
    };

    return (
        <div>
            <div className="mb-6">
                {/* FIX: Changed navigation to use a string path. */}
                <button onClick={() => navigate('/practitioner-dashboard')} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    {t.backToDashboard}
                </button>
            </div>

            <div className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <h2 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">
                        {t.practitionerProfileEdit}
                    </h2>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div
                            className={`w-full p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors duration-200 ease-in-out ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-300 dark:border-slate-700 hover:border-primary-400'}`}
                            onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop} onClick={handleImageClick}
                        >
                             <div className="flex flex-col items-center justify-center space-y-3">
                                <div className="relative group">
                                     <img
                                        className="w-32 h-32 rounded-full object-cover border-4 border-slate-200 dark:border-slate-700"
                                        src={profileImage || "https://i.pravatar.cc/128"}
                                        alt="Profile"
                                    />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center rounded-full transition-opacity duration-200">
                                        <IconCamera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                    </div>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                                </div>
                                {uploadSuccess ? (
                                    <div className="flex items-center text-green-600 dark:text-green-400">
                                        <IconCheckCircle className="w-5 h-5 mr-2"/>
                                        <p className="text-sm font-semibold">{t.photoUploadSuccess}</p>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <p className="text-sm text-slate-600 dark:text-slate-400">{t.clickOrDragToUpload}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="name" className="label-class">{t.fullName}</label>
                            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                        <div>
                            <label htmlFor="specialty" className="label-class">{t.specialty}</label>
                            <input type="text" id="specialty" name="specialty" value={formData.specialty} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                        <div>
                            <label htmlFor="email" className="label-class">{t.email}</label>
                            <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                         <div>
                            <label htmlFor="phone" className="label-class">{t.phoneNo}</label>
                            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                        <div className="text-right pt-4">
                             <button type="submit" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-end gap-2 disabled:bg-slate-400" disabled={isSubmitting}>
                                {isSubmitting ? <IconSpinner className="w-5 h-5" /> : <IconCheckCircle className="w-5 h-5" />}
                                {isSubmitting ? t.saving : t.saveChanges}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PractitionerProfileEdit;