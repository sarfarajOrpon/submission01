
"use client";
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { saveProfile } from './actions'; // Import the Server Action
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

// ... (Input, Textarea, Select components remain the same)
const Input = ({ name, label, ...props }) => (
    <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input id={name} name={name} {...props} className="form-input" />
    </div>
);

// Reusable Textarea component
const Textarea = ({ name, label, ...props }) => (
    <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <textarea id={name} name={name} {...props} className="form-input"></textarea>
    </div>
);

// Reusable Select component
const Select = ({ name, label, children, ...props }) => (
    <div className="mb-4">
        <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select id={name} name={name} {...props} className="form-input">
            {children}
        </select>
    </div>
);

const StudentProfileForm = () => {
    const [currentStep, setCurrentStep] = useState(0);
    const [formData, setFormData] = useState({
        school_education: [{}],
        university_education: [{}],
        travel_history: [{}]
    });
    const formRef = useRef(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const TOTAL_STEPS = 7;

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (user) {
                if (user.emailVerified) {
                    setUser(user);
                } else {
                    router.push('/login?message=verify_email');
                }
            } else {
                router.push('/login');
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, [router]);

    const handleSignOut = async () => {
        await signOut(auth);
        router.push('/login');
    };

    const nextStep = () => {
        if (currentStep < TOTAL_STEPS - 1) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        
        if (name.includes('_')) {
            const [field, index, key] = name.split('_');
            const newArray = [...formData[field]];
            newArray[index] = { ...newArray[index], [key]: value };
            setFormData({ ...formData, [field]: newArray });
        } else if (type === 'checkbox') {
            const currentValues = formData[name] || [];
            if (checked) {
                setFormData({ ...formData, [name]: [...currentValues, value] });
            } else {
                setFormData({ ...formData, [name]: currentValues.filter(v => v !== value) });
            }
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };
    
    const addDynamicRow = (field) => {
        setFormData(prev => ({ ...prev, [field]: [...prev[field], {}] }));
    };

    const removeDynamicRow = (field, index) => {
        setFormData(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
    };

    const generatePdf = () => {
        const doc = new jsPDF();
        doc.text("Student Profile Summary", 20, 20);

        let y = 30;
        for (const [key, value] of Object.entries(formData)) {
            doc.text(`${key.replace(/_/g, ' ')}:`, 20, y);
            if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
                 doc.autoTable({ startY: y + 5, head: [Object.keys(value[0])], body: value.map(row => Object.values(row)) });
                 y = doc.autoTable.previous.finalY + 15;
            } else if(Array.isArray(value)){
                doc.text(value.join(', '), 60, y);
                 y += 10;
            } else {
                doc.text(String(value), 60, y);
                 y += 10;
            }
        }

        doc.save("student-profile.pdf");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Form Submitted", formData);
        
        const result = await saveProfile(formData, user.uid);

        if (result.success) {
            generatePdf();
            document.getElementById('successMessage').classList.remove('hidden');
            document.getElementById('studentForm').classList.add('hidden');
        } else {
            // Handle error
            console.error("Error saving profile:", result.error);
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen"><p className="text-white">Loading...</p></div>;
    }

    if (!user) {
        return null; // The redirect is handled in useEffect
    }

    return (
        <div className="container mx-auto max-w-4xl min-h-screen flex items-center justify-center p-4">
            <div className="glass-card w-full p-6 sm:p-8 md:p-12">
                <div id="studentForm">
                    <div className="flex justify-between items-center mb-8">
                        <h1 className="text-4xl font-bold text-white mb-2">Student Profile Form</h1>
                        <div>
                             <button onClick={() => router.push('/profile')} className="btn-secondary mr-2">My Profile</button>
                             <button onClick={handleSignOut} className="btn-secondary">Sign Out</button>
                        </div>
                    </div>
                    <p className="text-gray-400 mt-2 text-center">Your first step towards an international education.</p>
                    <div className="mb-8 mt-8">
                        <div className="progress-bar w-full rounded-full h-2.5">
                            <div
                                className="progress-bar-fill h-2.5 rounded-full"
                                style={{ width: `${((currentStep + 1) / TOTAL_STEPS) * 100}%` }}
                            ></div>
                        </div>
                        <div className="text-center text-sm text-gray-400 mt-2">Step {currentStep + 1} of {TOTAL_STEPS}</div>
                    </div>

                    <form ref={formRef} onSubmit={handleSubmit} className="transition-all duration-500">
                        {/* Step 1: Academic Background */}
                        <div style={{ display: currentStep === 0 ? 'block' : 'none' }}>
                           <h2 class="text-2xl font-semibold text-gray-100 mb-6">1. Academic Background</h2>
                           {/* ... same as before ... */}
                        </div>
                        
                        {/* Step 2: University Preferences */}
                        <div style={{ display: currentStep === 1 ? 'block' : 'none' }}>
                           <h2 class="text-2xl font-semibold text-gray-100 mb-6">2. University Selection</h2>
                           {/* ... same as before ... */}
                        </div>

                         {/* Step 3: Contact Information */}
                        <div style={{ display: currentStep === 2 ? 'block' : 'none' }}>
                            <h2 class="text-2xl font-semibold text-gray-100 mb-6">3. Contact Information</h2>
                            <Textarea name="current_address" label="Current Residential Address" onChange={handleInputChange} required />
                            <Textarea name="permanent_address" label="Permanent Home Address (if different)" onChange={handleInputChange} />
                            <Input type="tel" name="primary_phone" label="Primary Phone Number" onChange={handleInputChange} required />
                            <Input type="tel" name="secondary_phone" label="Secondary Phone Number (Optional)" onChange={handleInputChange} />
                            <Input type="email" name="email" label="Email Address" onChange={handleInputChange} required />
                        </div>
                        
                        {/* Step 4: Family & Emergency Contact */}
                        <div style={{ display: currentStep === 3 ? 'block' : 'none' }}>
                            <h2 class="text-2xl font-semibold text-gray-100 mb-6">4. Family & Emergency</h2>
                            <Input name="spouse_name" label="Spouse/Partner Name" onChange={handleInputChange}/>
                            <Input type="date" name="spouse_dob" label="Date of Birth" onChange={handleInputChange}/>
                             <Input type="email" name="spouse_email" label="Email Address" onChange={handleInputChange}/>
                             <Textarea name="children_info" label="Children (Names & DOBs)" onChange={handleInputChange}/>
                             <Input name="emergency_name" label="Emergency Contact Full Name" onChange={handleInputChange} required/>
                             <Input name="emergency_relation" label="Relationship to You" onChange={handleInputChange} required/>
                             <Input type="tel" name="emergency_phone" label="Emergency Contact Phone" onChange={handleInputChange} required/>
                             <Input type="email" name="emergency_email" label="Emergency Contact Email" onChange={handleInputChange} required/>
                        </div>

                        {/* Step 5: Immigration & Travel */}
                        <div style={{ display: currentStep === 4 ? 'block' : 'none' }}>
                           <h2 class="text-2xl font-semibold text-gray-100 mb-6">5. Immigration & Travel History</h2>
                           {/* ... same as before ... */}
                        </div>

                        {/* Step 6: Document Checklist */}
                        <div style={{ display: currentStep === 5 ? 'block' : 'none' }}>
                            <h2 class="text-2xl font-semibold text-gray-100 mb-6">6. Document Checklist</h2>
                            <label className="inline-flex items-center"><input type="checkbox" name="document_checklist" value="Passport" onChange={handleInputChange} className="custom-checkbox"/> <span className="ml-2">Passport</span></label>
                           {/* Add other checkboxes here */}
                        </div>
                        
                        {/* Step 7: Financials & Declaration */}
                        <div style={{ display: currentStep === 6 ? 'block' : 'none' }}>
                           <h2 class="text-2xl font-semibold text-gray-100 mb-6">7. Financial & Declaration</h2>
                           {/* ... same as before ... */}
                        </div>


                        <div className="mt-10 flex justify-between items-center">
                            {currentStep > 0 && <button type="button" onClick={prevStep} className="btn-secondary">Previous</button>}
                            {currentStep < TOTAL_STEPS - 1 && <button type="button" onClick={nextStep} className="btn-primary ml-auto">Next</button>}
                            {currentStep === TOTAL_STEPS - 1 && <button type="submit" className="btn-primary ml-auto">Submit Application</button>}
                        </div>
                    </form>
                </div>

                <div id="successMessage" className="hidden text-center p-8">
                     <h2 className="text-3xl font-bold text-white mt-4">Thank You!</h2>
                     <p className="text-gray-300 mt-2">Your profile has been submitted and saved successfully. Your PDF has been generated.</p>
                </div>
            </div>
        </div>
    );
};

export default StudentProfileForm;
