# Healthcare Clinic & Pharmacy Suite - Backend API

A Node.js + Express backend API for the Healthcare Clinic & Pharmacy Suite frontend application.

## Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control (RBAC)
- **Roles**: Admin, Doctor, Pharmacist, Patient
- **Database**: MySQL with connection pooling
- **API Routes**: Complete REST API matching frontend requirements
- **Audit Logging**: Comprehensive audit trail for all actions
- **Error Handling**: Centralized error handling middleware

## Prerequisites

- Node.js (latest LTS version)
- MySQL 8.0 or higher
- npm or yarn

## Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
   - Copy `.env.example` to `.env`
   - Update the `.env` file with your database credentials and JWT secret:

```env
PORT=8080
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=pharmacy_db
DB_PORT=3306

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173
```

3. **Create MySQL database**:
```sql
CREATE DATABASE pharmacy_db;
```

4. **Run database schema and seed data**:
```bash
npm run seed
```

This will:
- Create all necessary tables
- Seed the database with sample users and data

## Running the Server

**Development mode**:
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login and get JWT token
- `POST /api/auth/logout` - Logout (requires authentication)
- `GET /api/auth/me` - Get current user info (requires authentication)

### Dashboard
- `GET /api/dashboard/finance/reports` - Admin: Daily finance reports
- `GET /api/dashboard/products/profitability` - Admin: Product profitability
- `GET /api/dashboard/attendance` - Admin: Agent attendance logs
- `GET /api/dashboard/audit` - Admin: Audit log viewer
- `GET /api/dashboard/queue` - Doctor: Patient queue
- `GET /api/dashboard/patients/:patientId/sales` - Doctor: Patient sales history
- `GET /api/dashboard/inventory` - Pharmacist: Inventory view
- `GET /api/dashboard/inventory/low-stock` - Pharmacist: Low stock alerts
- `GET /api/dashboard/patient/records` - Patient: Medical records
- `GET /api/dashboard/patient/prescriptions` - Patient: Active prescriptions

### Sales (Prescriptions)
- `GET /api/sales` - Get all prescriptions
- `GET /api/sales/attributes` - Get medication attributes/variants
- `GET /api/sales/:id` - Get prescription by ID
- `POST /api/sales` - Create new prescription (Doctor only)
- `PUT /api/sales/:id` - Update prescription
- `DELETE /api/sales/:id` - Cancel prescription

### Office
- `POST /api/office/attendance/check-in` - Check in
- `POST /api/office/attendance/check-out` - Check out
- `GET /api/office/attendance/status` - Get attendance status
- `POST /api/office/audit/log` - Log action

### Inventory
- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/low-stock` - Get low stock items
- `GET /api/inventory/:id` - Get inventory item by ID
- `PUT /api/inventory/:id` - Update inventory item
- `POST /api/inventory/dispense` - Dispense medication (Pharmacist only)

### Support (Tickets)
- `GET /api/support/tickets` - Get all tickets
- `GET /api/support/tickets/:id` - Get ticket by ID
- `POST /api/support/tickets` - Create ticket (Doctor only)
- `POST /api/support/tickets/:id/assign` - Assign ticket
- `POST /api/support/tickets/:id/resolve` - Resolve ticket
- `PUT /api/support/tickets/:id` - Update ticket

### Notifications
- `GET /api/notifications` - Get all notifications
- `GET /api/notifications/unread-count` - Get unread count
- `POST /api/notifications/:id/read` - Mark notification as read
- `POST /api/notifications/read-all` - Mark all as read

### Patients
- `GET /api/patients` - Get all patients (Doctor/Admin only)
- `GET /api/patients/:id` - Get patient by ID
- `GET /api/patients/:id/history` - Get patient medical history

## Authentication

All routes except `/api/auth/login` require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Role-Based Access Control

- **Admin**: Full access to all endpoints
- **Doctor**: Access to patient queue, prescriptions, tickets
- **Pharmacist**: Access to inventory, dispensing, assigned tickets
- **Patient**: Access to own records and prescriptions only

## Seed Data

The seed script creates the following test users:

- **Admin**: `admin@clinic.com` / `password123`
- **Doctor**: `doctor@clinic.com` / `password123`
- **Pharmacist**: `pharmacist@clinic.com` / `password123`
- **Patient 1**: `patient1@example.com` / `password123`
- **Patient 2**: `patient2@example.com` / `password123`

**⚠️ Warning**: Change these passwords in production!

## Example API Requests

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@clinic.com",
    "password": "password123",
    "role": "doctor"
  }'
```

### Get Patient Queue (with auth token)
```bash
curl -X GET http://localhost:8080/api/dashboard/queue \
  -H "Authorization: Bearer <your_jwt_token>"
```

### Create Prescription
```bash
curl -X POST http://localhost:8080/api/sales \
  -H "Authorization: Bearer <your_jwt_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": 4,
    "medicationName": "Paracetamol 500mg",
    "dosage": "500mg",
    "frequency": "twice-daily",
    "duration": 7,
    "quantity": 14,
    "price": 2.50
  }'
```

## Database Schema

The database includes the following tables:

- `users` - User accounts and authentication
- `prescriptions` - Prescriptions/sales records
- `inventory` - Inventory items
- `attendance` - Staff attendance logs
- `notifications` - User notifications
- `audit_logs` - Audit trail
- `tickets` - Internal support tickets
- `sales_attributes` - Medication variants/attributes
- `medical_records` - Patient medical records

## Error Handling

The API returns standardized error responses:

```json
{
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Development

The server uses:
- **Express** for routing and middleware
- **mysql2** with connection pooling for database access
- **jsonwebtoken** for JWT authentication
- **bcrypt** for password hashing
- **cors** for cross-origin requests
- **dotenv** for environment variables

## Production Considerations

1. **Change JWT secret** to a strong, random value
2. **Update CORS origin** to your frontend domain
3. **Use environment variables** for all sensitive data
4. **Enable SSL/TLS** for HTTPS
5. **Set up database backups**
6. **Use a process manager** like PM2
7. **Set up logging** and monitoring
8. **Review and tighten** RBAC permissions

## License

Private project - All rights reserved
