# Healthcare Clinic & Pharmacy Suite - Frontend

A comprehensive React frontend application for managing a Healthcare Clinic & Pharmacy, built with Vite, Tailwind CSS, Shadcn/UI, TanStack Query, and Zustand.

## Features

### Role-Based Access Control (RBAC)
- **Administrator**: Full access to finance reports, attendance logs, and audit logs
- **Doctor (Supervisor)**: Patient queue management, clinical consultations, prescription creation
- **Pharmacist (Agent)**: Inventory management, low stock alerts, medication dispensing
- **Patient (Client)**: View medical records, active prescriptions, and renewal requests

### Key Features

1. **Dashboard System**
   - Four distinct dashboards tailored to each role
   - Real-time data updates using React Query
   - Comprehensive analytics and reporting

2. **Prescription Management**
   - Prescription creator with react-hook-form and Zod validation
   - Medication variant selection (dosage, duration, price)
   - Patient sales history and medical records

3. **Clinical Communication**
   - Internal ticketing system
   - Doctors can assign tickets to pharmacy
   - Pharmacists can resolve tickets
   - Real-time updates

4. **Notification System**
   - Bell icon with dropdown menu
   - Notifications for inventory requests, low stock warnings, and ticket assignments
   - Unread count indicators

5. **Privacy Mode**
   - Toggle to blur/hide patient names and diagnosis
   - Ensures data privacy in clinical settings
   - Hover to reveal sensitive information

6. **Attendance System**
   - Check-in/out functionality for staff
   - Attendance tracking and reporting

7. **Inventory Management**
   - Real-time inventory view
   - Low stock alerts
   - Dispensing interface with transactional safety

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Shadcn/UI** - Component library
- **TanStack Query (React Query)** - Data fetching and caching
- **Zustand** - State management
- **React Router** - Routing
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Lucide React** - Icons
- **Recharts** - Charting library

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout/         # Layout components (Sidebar, Header)
│   ├── ui/             # Shadcn/UI components
│   ├── ClinicalCommunication.jsx
│   ├── PrescriptionCreator.jsx
│   └── ProtectedRoute.jsx
├── hooks/              # Custom React hooks
│   └── usePrivacy.js
├── pages/              # Page components
│   ├── Admin/          # Admin dashboard pages
│   ├── Doctor/         # Doctor dashboard pages
│   ├── Pharmacist/     # Pharmacist dashboard pages
│   ├── Patient/        # Patient portal pages
│   └── Auth/           # Authentication pages
├── services/           # API service layer
│   └── api.js          # API endpoints mapping
├── store/              # Zustand stores
│   ├── authStore.js    # Authentication state
│   └── privacyStore.js # Privacy mode state
└── lib/                # Utility functions
    └── utils.js        # Helper functions
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

3. Start the development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

## API Integration

The application expects a Node.js/Express backend with the following endpoints:

- `/api/auth/*` - Authentication endpoints
- `/api/dashboard/*` - Dashboard data endpoints
- `/api/sales/*` - Prescription/sales endpoints
- `/api/office/*` - Office management endpoints
- `/api/inventory/*` - Inventory management endpoints
- `/api/support/*` - Internal support/ticketing endpoints
- `/api/notifications/*` - Notification endpoints
- `/api/patients/*` - Patient data endpoints

## Environment Variables

- `VITE_API_BASE_URL` - Base URL for the backend API (default: `/api`)

## Development

The application uses:
- **React Query** for server state management with automatic refetching
- **Zustand** for client-side state (auth, privacy mode)
- **Protected routes** based on user roles
- **Audit logging** for all CUD operations on sensitive medical data

## License

Private project - All rights reserved

