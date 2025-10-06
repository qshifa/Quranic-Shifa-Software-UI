import React, { useState, useRef } from 'react';
import { Patient } from '../types';
import { IconCamera, IconCheckCircle, IconSpinner, IconUserPlus, IconAlertTriangle } from '../components/Icons';
import { ToastType } from '../components/Toast';
import { scanTextForSuspiciousUrls } from '../types';
import { useAppContext } from '../context/AppContext';

interface PatientRegistrationProps {
    navigate: (path: string) => void;
    showToast: (message: string, type: ToastType) => void;
    onAddPatient: (patientData: Omit<Patient, 'id'>) => Promise<void>;
}

const PatientRegistration: React.FC<PatientRegistrationProps> = ({ navigate, showToast, onAddPatient }) => {
    const { t } = useAppContext();
    const [formData, setFormData] = useState({
        country: 'Bangladesh' as 'Bangladesh' | 'Abroad',
        name: '',
        age: '',
        gender: 'Male' as 'Male' | 'Female' | 'Other',
        mobile: '',
        email: '',
        emergencyContact: '',
        address: '',
        hasPreviousRuqyah: false,
        previousExperience: '',
        passportNumber: '',
        representativeName: '',
        representativeRelation: '',
        representativeMobile: '',
    });
    
    const [errors, setErrors] = useState({
        mobile: '',
        email: '',
        representativeMobile: ''
    });
    
    const [profileImage, setProfileImage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validatePhoneNumber = (phone: string) => {
        const phoneRegex = /^01[3-9]\d{8}$/;
        return phoneRegex.test(phone);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        let formIsValid = true;
        const newErrors = { mobile: '', email: '', representativeMobile: ''};

        if (!validatePhoneNumber(formData.mobile)) {
            newErrors.mobile = t.invalidMobile;
            formIsValid = false;
        }

        if (formData.country === 'Abroad' && formData.representativeMobile && !validatePhoneNumber(formData.representativeMobile)) {
             newErrors.representativeMobile = t.invalidRepMobile;
            formIsValid = false;
        }

        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = t.invalidEmail;
            formIsValid = false;
        }
        
        setErrors(newErrors);

        if (formIsValid) {
            setIsSubmitting(true);
            const newPatientData: Omit<Patient, 'id'> = {
                ...formData,
                age: parseInt(formData.age, 10),
                profilePictureUrl: profileImage || `https://i.pravatar.cc/150?u=${Date.now()}`,
                email: formData.email || undefined,
            };

            try {
                await onAddPatient(newPatientData);
                // The parent App component will navigate on success now
            } finally {
                setIsSubmitting(false);
            }
        } else {
            showToast(t.formErrors, 'error');
        }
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
    
    const suspiciousUrls = scanTextForSuspiciousUrls(formData.previousExperience);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">{t.newPatientRegistration}</h2>
            </div>
            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-3xl">
                <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-lg sm:rounded-xl sm:px-10 border border-slate-200 dark:border-slate-800">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div
                            className={`w-full p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors duration-200 ease-in-out ${isDragging ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-300 dark:border-slate-700 hover:border-primary-400'}`}
                            onDragEnter={handleDragEnter} onDragLeave={handleDragLeave} onDragOver={handleDragOver} onDrop={handleDrop} onClick={handleImageClick}
                        >
                            <div className="flex flex-col items-center justify-center space-y-3">
                                <div className="relative group">
                                     <img
                                        className="w-32 h-32 rounded-full object-cover border-4 border-slate-200 dark:border-slate-700"
                                        src={profileImage || "https://i.pravatar.cc/128?u=new"}
                                        alt="Profile"
                                    />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center rounded-full transition-opacity duration-200">
                                        <IconCamera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                    </div>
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
                                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="country" className="label-class">{t.country}</label>
                            <select id="country" name="country" value={formData.country} onChange={handleInputChange} className="input-class">
                                <option value="Bangladesh">{t.bangladesh}</option>
                                <option value="Abroad">{t.abroad}</option>
                            </select>
                        </div>

                        {formData.country === 'Bangladesh' ? (
                            <>
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="name" className="label-class">{t.patientName}</label>
                                        <input type="text" name="name" id="name" required value={formData.name} onChange={handleInputChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="age" className="label-class">{t.age}</label>
                                        <input type="number" name="age" id="age" required value={formData.age} onChange={handleInputChange} className="input-class" />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="gender" className="label-class">{t.gender}</label>
                                    <select id="gender" name="gender" value={formData.gender} onChange={handleInputChange} className="input-class">
                                        <option value="Male">{t.male}</option>
                                        <option value="Female">{t.female}</option>
                                        <option value="Other">{t.other}</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="mobile" className="label-class">{t.mobileNumber}</label>
                                        <input type="tel" name="mobile" id="mobile" required value={formData.mobile} onChange={handleInputChange} className="input-class" />
                                        {errors.mobile && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.mobile}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="emergencyContact" className="label-class">{t.emergencyContactOptional}</label>
                                        <input type="tel" name="emergencyContact" id="emergencyContact" value={formData.emergencyContact} onChange={handleInputChange} className="input-class" />
                                    </div>
                                </div>
                                 <div>
                                    <label htmlFor="email" className="label-class">{t.emailOptional}</label>
                                    <input type="email" name="email" id="email" value={formData.email} onChange={handleInputChange} className="input-class" />
                                    {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
                                </div>

                                <div>
                                    <label htmlFor="address" className="label-class">{t.address}</label>
                                    <textarea id="address" name="address" rows={3} value={formData.address} onChange={handleInputChange} className="input-class"></textarea>
                                </div>
                            </>
                        ) : (
                             <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="name" className="label-class">{t.patientName}</label>
                                        <input type="text" name="name" id="name" required value={formData.name} onChange={handleInputChange} className="input-class" />
                                    </div>
                                     <div>
                                        <label htmlFor="passportNumber" className="label-class">{t.passportNumber}</label>
                                        <input type="text" name="passportNumber" id="passportNumber" value={formData.passportNumber} onChange={handleInputChange} className="input-class" />
                                    </div>
                                </div>
                                 <h3 className="text-lg font-semibold border-b pb-2 mt-4">{t.representativeDetails}</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                                     <div>
                                        <label htmlFor="representativeName" className="label-class">{t.representativeName}</label>
                                        <input type="text" name="representativeName" id="representativeName" required value={formData.representativeName} onChange={handleInputChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="representativeRelation" className="label-class">{t.relationWithPatient}</label>
                                        <input type="text" name="representativeRelation" id="representativeRelation" required value={formData.representativeRelation} onChange={handleInputChange} className="input-class" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label htmlFor="representativeMobile" className="label-class">{t.representativeMobile}</label>
                                        <input type="tel" name="representativeMobile" id="representativeMobile" required value={formData.representativeMobile} onChange={handleInputChange} className="input-class" />
                                        {errors.representativeMobile && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.representativeMobile}</p>}
                                    </div>
                                </div>
                            </>
                        )}
                        
                        <fieldset className="space-y-2">
                                <legend className="label-class">{t.previousRuqyahQuestion}</legend>
                                <div className="flex items-center space-x-4">
                                   <div className="flex items-center">
                                        <input id="ruqyah-yes" name="ruqyah-history" type="radio" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-slate-300" onChange={() => setFormData(p => ({...p, hasPreviousRuqyah: true}))} checked={formData.hasPreviousRuqyah} />
                                        <label htmlFor="ruqyah-yes" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">{t.yes}</label>
                                    </div>
                                    <div className="flex items-center">
                                        <input id="ruqyah-no" name="ruqyah-history" type="radio" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-slate-300" onChange={() => setFormData(p => ({...p, hasPreviousRuqyah: false}))} checked={!formData.hasPreviousRuqyah}/>
                                        <label htmlFor="ruqyah-no" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">{t.no}</label>
                                    </div>
                                </div>
                        </fieldset>

                        {formData.hasPreviousRuqyah && (
                            <div>
                                <label htmlFor="previousExperience" className="label-class">{t.previousExperienceOptional}</label>
                                <textarea id="previousExperience" name="previousExperience" rows={4} value={formData.previousExperience} onChange={handleInputChange} className="input-class"></textarea>
                                {suspiciousUrls.length > 0 && (
                                    <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/50 border-l-4 border-amber-400 text-amber-800 dark:text-amber-300">
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <IconAlertTriangle className="h-5 w-5" />
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-semibold">{t.suspiciousLinkWarning}</p>
                                                <ul className="text-xs list-disc list-inside mt-1">
                                                    {suspiciousUrls.map((url, index) => <li key={index} className="truncate font-mono">{url}</li>)}
                                                </ul>
                                                <p className="text-xs mt-1">{t.suspiciousLinkDesc}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:bg-slate-400">
                             {isSubmitting ? ( <><IconSpinner className="w-6 h-6 mr-3" /> {t.registering}</> ) : ( <><IconUserPlus className="w-6 h-6 mr-2" /> {t.register}</> )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PatientRegistration;