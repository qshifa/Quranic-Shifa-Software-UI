import React, { useState } from 'react';
import { View, Practitioner } from '../types';
import { IconArrowLeft, IconSpinner, IconCheckCircle } from '../components/Icons';

interface PractitionerProfileEditProps {
    practitioner: Practitioner;
    onUpdatePractitioner: (updatedPractitioner: Practitioner) => void;
    navigate: (view: View) => void;
}

const PractitionerProfileEdit: React.FC<PractitionerProfileEditProps> = ({ practitioner, onUpdatePractitioner, navigate }) => {
    const [formData, setFormData] = useState({
        name: practitioner.name,
        specialty: practitioner.specialty,
        email: practitioner.email,
        phone: practitioner.phone,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setTimeout(() => { // Simulate API call
            onUpdatePractitioner({ ...practitioner, ...formData });
            setIsSubmitting(false);
            navigate(View.PRACTITIONER_DASHBOARD);
        }, 1000);
    };

    return (
        <div>
            <div className="mb-6">
                <button onClick={() => navigate(View.PRACTITIONER_DASHBOARD)} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    ড্যাশবোর্ডে ফিরে যান
                </button>
            </div>

            <div className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <h2 className="text-xl font-bold p-6 border-b text-slate-800 dark:text-white border-slate-200 dark:border-slate-700">
                        প্র্যাকটিশনার প্রোফাইল সম্পাদনা
                    </h2>
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="flex flex-col items-center gap-4">
                            <img src={practitioner.profilePictureUrl} alt={practitioner.name} className="w-24 h-24 rounded-full border-4 border-primary-300"/>
                            <button type="button" className="text-sm font-semibold text-primary-600 hover:underline">ছবি পরিবর্তন করুন</button>
                        </div>
                        <div>
                            <label htmlFor="name" className="label-class">পূর্ণ নাম</label>
                            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                        <div>
                            <label htmlFor="specialty" className="label-class">বিশেষত্ব</label>
                            <input type="text" id="specialty" name="specialty" value={formData.specialty} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                        <div>
                            <label htmlFor="email" className="label-class">ইমেইল</label>
                            <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                         <div>
                            <label htmlFor="phone" className="label-class">ফোন নম্বর</label>
                            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="input-class mt-1"/>
                        </div>
                        <div className="text-right pt-4">
                             <button type="submit" className="px-6 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-end gap-2 disabled:bg-slate-400" disabled={isSubmitting}>
                                {isSubmitting ? <IconSpinner className="w-5 h-5" /> : <IconCheckCircle className="w-5 h-5" />}
                                {isSubmitting ? 'সংরক্ষণ করা হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PractitionerProfileEdit;
