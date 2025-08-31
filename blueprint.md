# Student Profile Form Application

## Overview

This application is a multi-step student profile form designed to collect information from students applying for international universities. It provides a user-friendly and interactive experience with a progress bar and step-by-step navigation. Upon successful submission, the application generates a detailed, colorful, and professionally formatted PDF summary of the student's information and saves the data to a secure Firestore database. Users can also view their submitted profile information on a dedicated page.

## Features

*   **Multi-step Form:** The form is divided into seven steps to guide the user through the information-gathering process.
*   **Interactive UI:** The form includes a progress bar, step indicators, and navigation buttons for a smooth user experience.
*   **Dynamic Fields:** The form supports dynamically adding and removing fields for academic qualifications, university education, and travel history.
*   **Conditional Logic:** The form displays certain fields based on the user's input, such as showing visa details only if the user has previously applied for a visa.
*   **PDF Generation:** Upon submission, the application generates a formatted PDF containing all the information provided by the student.
*   **Authentication:**
    *   User sign-up and sign-in with email and password.
    *   Email verification for new user accounts.
    *   Protected routes to ensure only authenticated and verified users can access the form.
*   **Profile Viewing:**
    *   A dedicated `/profile` page for users to view their saved data.
    *   Securely fetches and displays the data associated with the logged-in user.

## Design and Styling

*   **Color Palette:** The application uses a modern "neurolink" inspired color palette with a combination of blues, grays, and whites to create a clean and professional look.
*   **Typography:** The application uses the 'Inter' font, a clean and readable sans-serif font.
*   **Layout:** The application features a responsive, centered layout for optimal viewing on all screen sizes.
*   **Animations and Effects:** Subtle animations and glassmorphism effects enhance the user experience.

## Technical Details

*   **Framework:** Next.js (App Router)
*   **Styling:** Tailwind CSS
*   **PDF Generation:** `jspdf`, `jspdf-autotable`
*   **Database:** Firebase Firestore
*   **Authentication:** Firebase Authentication

## Current Plan: Implement Profile Viewing

1.  **Create Fetch Action:** Create a new Server Action `getProfile(userId)` in `src/app/actions.ts` to fetch a user's profile data from Firestore.
2.  **Build Profile Page:** Create a new page at `src/app/profile/page.tsx` to display the fetched user data in a read-only format.
3.  **Add Navigation:** Add a "My Profile" link on the main form page (`src/app/page.tsx`) for easy access.