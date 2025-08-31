
"use client";
import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getProfile } from '@/app/actions';
import { useRouter } from 'next/navigation';

const ProfilePage = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                if (user.emailVerified) {
                    const result = await getProfile(user.uid);
                    if (result.success) {
                        setProfile(result.data);
                    } else {
                        setError('Could not fetch profile. ');
                    }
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

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen"><p className="text-white">Loading profile...</p></div>;
    }

    if (error) {
        return <div className="flex items-center justify-center min-h-screen"><p className="text-red-500">{error}</p></div>;
    }

    if (!profile) {
        return (
            <div className="container mx-auto max-w-4xl min-h-screen flex items-center justify-center p-4 text-center">
                <div className="glass-card w-full p-8">
                    <h1 className="text-3xl font-bold text-white mb-4">No Profile Found</h1>
                    <p className="text-gray-300 mb-6">You have not created a profile yet. Please go to the form to create your profile.</p>
                    <button onClick={() => router.push('/')} className="btn-primary">Create Profile</button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto max-w-4xl min-h-screen p-4 sm:p-6 md:p-8">
            <div className="glass-card w-full p-6 sm:p-8 md:p-12">
                <div className="flex justify-between items-start">
                    <h1 className="text-4xl font-bold text-white mb-8">Your Student Profile</h1>
                     <button onClick={() => router.push('/')} className="btn-secondary">Edit Form</button>
                </div>
                
                {Object.entries(profile).map(([key, value]) => {
                     if (key === 'userId' || value === null || (Array.isArray(value) && value.length === 0)) return null;

                    return (
                        <div key={key} className="mb-6 border-b border-gray-700 pb-4">
                            <h2 className="text-xl font-semibold text-gray-200 capitalize mb-2">{key.replace(/_/g, ' ')}</h2>
                            {Array.isArray(value) ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full bg-gray-900/50 rounded-lg">
                                        <thead>
                                            <tr>
                                                {Object.keys(value[0] || {}).map(subKey => (
                                                    <th key={subKey} className="text-left text-sm font-medium text-gray-400 p-3 capitalize">{subKey.replace(/_/g, ' ')}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {value.map((item, index) => (
                                                <tr key={index} className="border-t border-gray-700 hover:bg-gray-800/50">
                                                    {Object.values(item).map((itemValue, i) => (
                                                        <td key={i} className="p-3 text-gray-300">{String(itemValue)}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-gray-300">{String(value)}</p>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    );
};

export default ProfilePage;
