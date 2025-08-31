'use server';

import admin from 'firebase-admin';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    // NOTE: Replace with your Firebase project's credentials
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
    databaseURL: `https://console.firebase.google.com/project/${process.env.FIREBASE_PROJECT_ID}.firebaseio.com`,
  });
}

const db = admin.firestore();

export async function saveProfile(formData, userId) {
  try {
    const docRef = await db.collection('profiles').add({
        ...formData,
        userId: userId
    });
    console.log('Document written with ID: ', docRef.id);
    return { success: true, docId: docRef.id };
  } catch (error) {
    console.error('Error adding document: ', error);
    return { success: false, error: error.message };
  }
}

export async function getProfile(userId) {
    try {
        const querySnapshot = await db.collection('profiles').where('userId', '==', userId).limit(1).get();
        if (querySnapshot.empty) {
            return { success: true, data: null }; // No profile found for this user
        }
        const profileData = querySnapshot.docs[0].data();
        // Convert Firestore Timestamps to strings
        const sanitizedProfile = JSON.parse(JSON.stringify(profileData));
        return { success: true, data: sanitizedProfile };
    } catch (error) {
        console.error('Error getting document: ', error);
        return { success: false, error: error.message };
    }
}
