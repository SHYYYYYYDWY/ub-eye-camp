# UB EYE CAMP - Eye Care Management System

A comprehensive web application for managing eye care services, focusing on cataract patient screening, data management, document uploads, surgery reminders, and AI-based eye disease detection.

## Features

- 👁️ **Patient Registration**: Comprehensive screening form with personal details, address, card type selection, and medical data
- 📊 **Dashboard**: View all patients with search, filters, and statistics
- 🤖 **AI Eye Disease Detection**: Upload eye images for AI-powered preliminary analysis
- 📅 **Surgery Scheduling**: Set surgery dates and manage reminders
- 📁 **Document Management**: Upload and store patient photos and medical cards
- 🔐 **Admin Authentication**: Secure login for authorized staff

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Backend**: Firebase (Firestore, Storage, Authentication)
- **Forms**: React Hook Form, Zod validation
- **Icons**: Lucide React

## Prerequisites

- Node.js 18+ and npm
- Firebase Project (free tier is sufficient)

## Setup Instructions

### 1. Clone & Install

```bash
cd "UB EYE APP"
npm install
```

### 2. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable **Authentication** (Email/Password provider)
4. Create a **Firestore Database** (Start in test mode or production mode)
5. Create **Storage** buckets
6. Go to Project Settings → General → Your apps
7. Copy your Firebase configuration

### 3. Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

### 4. Firebase Security Rules

#### Firestore Rules

Go to Firestore → Rules and update:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /patients/{patientId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

#### Storage Rules

Go to Storage → Rules and update:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /patients/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### 5. Create Admin User

In Firebase Console → Authentication → Users → Add User:
- Email: admin@example.com (or your preferred email)
- Password: (set a strong password)

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 7. Build for Production

```bash
npm run build
npm start
```

## Usage Guide

1. **Login**: Use your admin credentials to access the system
2. **Dashboard**: View all registered patients and statistics
3. **New Patient**: Click "New Patient" to register a new screening
4. **AI Scan**: Use the AI Eye Scan tool for preliminary disease detection
5. **Patient Details**: Click on any patient to view details and schedule surgery

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── dashboard/         # Dashboard page
│   ├── login/             # Login page
│   ├── patient/           # Patient related pages
│   │   ├── new/          # New patient registration
│   │   └── [id]/         # Patient details
│   ├── scan/              # AI eye scan page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page (redirects)
│   └── providers.tsx      # Context providers
├── components/ui/         # Reusable UI components (shadcn/ui)
├── lib/
│   ├── firebase/          # Firebase configuration & helpers
│   │   ├── config.ts     # Firebase initialization
│   │   ├── firestore.ts  # Firestore CRUD operations
│   │   └── storage.ts    # File upload helpers
│   ├── context/           # React contexts
│   │   └── AuthContext.tsx
│   └── ai/                # AI services
│       └── gemini.ts      # AI analysis (placeholder)
└── ...
```

## Important Notes

- The AI Eye Disease Detection currently uses a **mock/placeholder** implementation. To integrate real AI:
  - Set up Google Generative AI (Gemini Vision) API
  - Create a server-side API route in `src/app/api/analyze`
  - Update `src/lib/ai/gemini.ts` to call your API
  
- **Security**: This is a basic implementation. For production:
  - Implement proper role-based access control
  - Add rate limiting
  - Enable Firebase App Check
  - Use Firebase Admin SDK for sensitive operations
  - Add audit logging

## Future Enhancements

- Multi-language support (Hindi/English)
- PDF report generation
- WhatsApp/SMS reminders
- Offline mode with sync
- Advanced analytics dashboard
- Role-based access (Admin, Doctor, Staff)

## Support

For issues or questions, please refer to the Firebase documentation or Next.js documentation.

## License

This project is created for eye care camp management purposes.
