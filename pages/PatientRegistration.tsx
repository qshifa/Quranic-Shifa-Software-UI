import React, { useState, useRef } from 'react';
import { View, Patient } from '../types';
import { IconCamera, IconCheckCircle, IconSpinner, IconUserPlus, IconAlertTriangle } from '../components/Icons';
import { ToastType } from '../components/Toast';
import { scanTextForSuspiciousUrls } from '../types';

interface PatientRegistrationProps {
    navigate: (view: View) => void;
    showToast: (message: string, type: ToastType) => void;
    onAddPatient: (patientData: Omit<Patient, 'id'>) => Promise<void>;
}

const PatientRegistration: React.FC<PatientRegistrationProps> = ({ navigate, showToast, onAddPatient }) => {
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
            newErrors.mobile = 'Please enter a valid 11-digit Bangladeshi mobile number.';
            formIsValid = false;
        }

        if (formData.country === 'Abroad' && !validatePhoneNumber(formData.representativeMobile)) {
             newErrors.representativeMobile = 'Please enter a valid 11-digit Bangladeshi mobile number for the representative.';
            formIsValid = false;
        }

        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address.';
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
            } finally {
                setIsSubmitting(false);
            }
        } else {
            showToast('Please fix the errors in the form.', 'error');
        }
    };
    
    const handleImageClick = () => fileInputRef.current?.click();
    const processFile = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => setProfileImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => e.target.files && processFile(e.target.files[0]);
    
    const suspiciousUrls = scanTextForSuspiciousUrls(formData.previousExperience);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">নতুন রোগী নিবন্ধন</h2>
            </div>
            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-3xl">
                <div className="bg-white dark:bg-slate-900 py-8 px-4 shadow-lg sm:rounded-xl sm:px-10 border border-slate-200 dark:border-slate-800">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div className="w-full p-6 border-2 border-dashed rounded-lg text-center cursor-pointer" onClick={handleImageClick}>
                             <img className="w-32 h-32 rounded-full object-cover mx-auto mb-2 border-4 border-slate-200 dark:border-slate-700" src={profileImage || "https://i.pravatar.cc/128?u=new"} alt="Profile"/>
                             <p className="text-sm text-slate-600 dark:text-slate-400">নতুন ছবি আপলোড করতে ক্লিক করুন</p>
                             <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                        </div>

                        <div>
                            <label htmlFor="country" className="label-class">দেশ</label>
                            <select id="country" name="country" value={formData.country} onChange={handleInputChange} className="input-class">
                                <option value="Bangladesh">বাংলাদেশ</option>
                                <option value="Abroad">বিদেশ</option>
                            </select>
                        </div>

                        {formData.country === 'Bangladesh' ? (
                            <>
                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="name" className="label-class">রোগীর নাম</label>
                                        <input type="text" name="name" id="name" required value={formData.name} onChange={handleInputChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="age" className="label-class">বয়স</label>
                                        <input type="number" name="age" id="age" required value={formData.age} onChange={handleInputChange} className="input-class" />
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="gender" className="label-class">লিঙ্গ</label>
                                    <select id="gender" name="gender" value={formData.gender} onChange={handleInputChange} className="input-class">
                                        <option value="Male">পুরুষ</option>
                                        <option value="Female">মহিলা</option>
                                        <option value="Other">অন্যান্য</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="mobile" className="label-class">মোবাইল নম্বর</label>
                                        <input type="tel" name="mobile" id="mobile" required value={formData.mobile} onChange={handleInputChange} className="input-class" />
                                        {errors.mobile && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.mobile}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="emergencyContact" className="label-class">জরুরি যোগাযোগের নম্বর (ঐচ্ছিক)</label>
                                        <input type="tel" name="emergencyContact" id="emergencyContact" value={formData.emergencyContact} onChange={handleInputChange} className="input-class" />
                                    </div>
                                </div>
                                 <div>
                                    <label htmlFor="email" className="label-class">ইমেইল (ঐচ্ছিক)</label>
                                    <input type="email" name="email" id="email" value={formData.email} onChange={handleInputChange} className="input-class" />
                                    {errors.email && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.email}</p>}
                                </div>

                                <div>
                                    <label htmlFor="address" className="label-class">ঠিকানা</label>
                                    <textarea id="address" name="address" rows={3} value={formData.address} onChange={handleInputChange} className="input-class"></textarea>
                                </div>
                            </>
                        ) : (
                             <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="name" className="label-class">Patient Name</label>
                                        <input type="text" name="name" id="name" required value={formData.name} onChange={handleInputChange} className="input-class" />
                                    </div>
                                     <div>
                                        <label htmlFor="passportNumber" className="label-class">Passport Number (Optional)</label>
                                        <input type="text" name="passportNumber" id="passportNumber" value={formData.passportNumber} onChange={handleInputChange} className="input-class" />
                                    </div>
                                </div>
                                 <h3 className="text-lg font-semibold border-b pb-2 mt-4">Representative Details (in Bangladesh)</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                                     <div>
                                        <label htmlFor="representativeName" className="label-class">Representative Name</label>
                                        <input type="text" name="representativeName" id="representativeName" required value={formData.representativeName} onChange={handleInputChange} className="input-class" />
                                    </div>
                                    <div>
                                        <label htmlFor="representativeRelation" className="label-class">Relation with Patient</label>
                                        <input type="text" name="representativeRelation" id="representativeRelation" required value={formData.representativeRelation} onChange={handleInputChange} className="input-class" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label htmlFor="representativeMobile" className="label-class">Representative Mobile</label>
                                        <input type="tel" name="representativeMobile" id="representativeMobile" required value={formData.representativeMobile} onChange={handleInputChange} className="input-class" />
                                        {errors.representativeMobile && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.representativeMobile}</p>}
                                    </div>
                                </div>
                            </>
                        )}
                        
                        <fieldset className="space-y-2">
                                <legend className="label-class">রোগী কি পূর্বে রুকইয়াহ করেছেন?</legend>
                                <div className="flex items-center space-x-4">
                                   <div className="flex items-center">
                                        <input id="ruqyah-yes" name="ruqyah-history" type="radio" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-slate-300" onChange={() => setFormData(p => ({...p, hasPreviousRuqyah: true}))} checked={formData.hasPreviousRuqyah} />
                                        <label htmlFor="ruqyah-yes" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">হ্যাঁ</label>
                                    </div>
                                    <div className="flex items-center">
                                        <input id="ruqyah-no" name="ruqyah-history" type="radio" className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-slate-300" onChange={() => setFormData(p => ({...p, hasPreviousRuqyah: false}))} checked={!formData.hasPreviousRuqyah}/>
                                        <label htmlFor="ruqyah-no" className="ml-2 block text-sm text-slate-900 dark:text-slate-200">না</label>
                                    </div>
                                </div>
                        </fieldset>

                        {formData.hasPreviousRuqyah && (
                            <div>
                                <label htmlFor="previousExperience" className="label-class">পূর্ব অভিজ্ঞতা সম্পর্কে লিখুন (ঐচ্ছিক)</label>
                                <textarea id="previousExperience" name="previousExperience" rows={4} value={formData.previousExperience} onChange={handleInputChange} className="input-class"></textarea>
                                {suspiciousUrls.length > 0 && (
                                    <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/50 border-l-4 border-amber-400 text-amber-800 dark:text-amber-300">
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <IconAlertTriangle className="h-5 w-5" />
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-semibold">সতর্কতা: সন্দেহজনক লিঙ্ক সনাক্ত হয়েছে!</p>
                                                <ul className="text-xs list-disc list-inside mt-1">
                                                    {suspiciousUrls.map((url, index) => <li key={index} className="truncate font-mono">{url}</li>)}
                                                </ul>
                                                <p className="text-xs mt-1">অপরিচিত লিঙ্কগুলিতে ক্লিক করা থেকে বিরত থাকুন।</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:bg-slate-400">
                             {isSubmitting ? ( <><IconSpinner className="w-6 h-6 mr-3" /> নিবন্ধন করা হচ্ছে...</> ) : ( <><IconUserPlus className="w-6 h-6 mr-2" /> নিবন্ধন সম্পন্ন করুন</> )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PatientRegistration;