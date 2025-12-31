import { db } from '../config/database.js';
import bcrypt from 'bcrypt';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedDatabase() {
  try {
    console.log('Starting database seeding...');

    // Read and execute schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = schema
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (const statement of statements) {
      if (statement.toLowerCase().includes('create database')) {
        // Skip CREATE DATABASE if it exists
        continue;
      }
      try {
        await db.query(statement);
      } catch (error) {
        // Ignore errors for tables that already exist
        if (!error.message.includes('already exists')) {
          console.error('Error executing statement:', error.message);
        }
      }
    }

    // Hash password for all users
    const defaultPassword = await bcrypt.hash('password123', 10);

    // Seed Users
    const users = [
      { name: 'Admin User', email: 'admin@clinic.com', role: 'admin', password: defaultPassword },
      { name: 'Dr. John Smith', email: 'doctor@clinic.com', role: 'doctor', password: defaultPassword },
      { name: 'Jane Pharmacist', email: 'pharmacist@clinic.com', role: 'pharmacist', password: defaultPassword },
      { name: 'Patient One', email: 'patient1@example.com', role: 'patient', password: defaultPassword },
      { name: 'Patient Two', email: 'patient2@example.com', role: 'patient', password: defaultPassword },
    ];

    console.log('Seeding users...');
    for (const user of users) {
      try {
        await db.query(
          'INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
          [user.name, user.email, user.password, user.role]
        );
      } catch (error) {
        if (!error.message.includes('Duplicate entry')) {
          console.error('Error seeding user:', error.message);
        }
      }
    }

    // Get user IDs
    const [adminUser] = await db.query('SELECT id FROM users WHERE email = ?', ['admin@clinic.com']);
    const [doctorUser] = await db.query('SELECT id FROM users WHERE email = ?', ['doctor@clinic.com']);
    const [pharmacistUser] = await db.query('SELECT id FROM users WHERE email = ?', ['pharmacist@clinic.com']);
    const [patient1] = await db.query('SELECT id FROM users WHERE email = ?', ['patient1@example.com']);
    const [patient2] = await db.query('SELECT id FROM users WHERE email = ?', ['patient2@example.com']);

    const adminId = adminUser[0]?.id;
    const doctorId = doctorUser[0]?.id;
    const pharmacistId = pharmacistUser[0]?.id;
    const patient1Id = patient1[0]?.id;
    const patient2Id = patient2[0]?.id;

    // Seed Inventory
    console.log('Seeding inventory...');
    const inventoryItems = [
      { name: 'Paracetamol 500mg', sku: 'PAR-500-001', category: 'Pain Relief', dosage: '500mg', variant: 'Tablet', quantity: 500, minimumStock: 50, maximumStock: 1000, price: 2.50 },
      { name: 'Amoxicillin 250mg', sku: 'AMX-250-001', category: 'Antibiotic', dosage: '250mg', variant: 'Capsule', quantity: 200, minimumStock: 30, maximumStock: 500, price: 5.00 },
      { name: 'Ibuprofen 200mg', sku: 'IBU-200-001', category: 'Pain Relief', dosage: '200mg', variant: 'Tablet', quantity: 15, minimumStock: 50, maximumStock: 500, price: 3.00 },
      { name: 'Aspirin 100mg', sku: 'ASP-100-001', category: 'Pain Relief', dosage: '100mg', variant: 'Tablet', quantity: 800, minimumStock: 100, maximumStock: 1000, price: 1.50 },
    ];

    for (const item of inventoryItems) {
      try {
        await db.query(
          `INSERT IGNORE INTO inventory 
          (name, sku, category, dosage, variant, quantity, minimumStock, maximumStock, price) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [item.name, item.sku, item.category, item.dosage, item.variant, item.quantity, item.minimumStock, item.maximumStock, item.price]
        );
      } catch (error) {
        if (!error.message.includes('Duplicate entry')) {
          console.error('Error seeding inventory:', error.message);
        }
      }
    }

    // Seed Sales Attributes
    console.log('Seeding sales attributes...');
    const salesAttributes = [
      { medicationName: 'Paracetamol', variant: 'Tablet', dosage: '500mg', price: 2.50 },
      { medicationName: 'Amoxicillin', variant: 'Capsule', dosage: '250mg', price: 5.00 },
      { medicationName: 'Ibuprofen', variant: 'Tablet', dosage: '200mg', price: 3.00 },
      { medicationName: 'Aspirin', variant: 'Tablet', dosage: '100mg', price: 1.50 },
    ];

    for (const attr of salesAttributes) {
      try {
        await db.query(
          'INSERT IGNORE INTO sales_attributes (medicationName, variant, dosage, price) VALUES (?, ?, ?, ?)',
          [attr.medicationName, attr.variant, attr.dosage, attr.price]
        );
      } catch (error) {
        if (!error.message.includes('Duplicate entry')) {
          console.error('Error seeding sales attributes:', error.message);
        }
      }
    }

    // Seed Prescriptions (if patients exist)
    if (patient1Id && doctorId) {
      console.log('Seeding prescriptions...');
      try {
        await db.query(
          `INSERT IGNORE INTO prescriptions 
          (patientId, doctorId, medicationName, dosage, frequency, duration, quantity, totalPrice, status) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [patient1Id, doctorId, 'Paracetamol 500mg', '500mg', 'twice-daily', 7, 14, 35.00, 'active']
        );
      } catch (error) {
        if (!error.message.includes('Duplicate entry')) {
          console.error('Error seeding prescription:', error.message);
        }
      }
    }

    // Seed Attendance
    if (doctorId) {
      console.log('Seeding attendance...');
      try {
        await db.query(
          'INSERT IGNORE INTO attendance (userId, type) VALUES (?, ?)',
          [doctorId, 'check-in']
        );
      } catch (error) {
        console.error('Error seeding attendance:', error.message);
      }
    }

    // Seed Notifications
    console.log('Seeding notifications...');
    if (pharmacistId) {
      try {
        await db.query(
          'INSERT IGNORE INTO notifications (userId, type, message, read) VALUES (?, ?, ?, ?)',
          [pharmacistId, 'low_stock', 'Ibuprofen 200mg is running low (15 units remaining)', false]
        );
      } catch (error) {
        console.error('Error seeding notification:', error.message);
      }
    }

    // Seed Audit Logs
    if (adminId) {
      console.log('Seeding audit logs...');
      try {
        await db.query(
          'INSERT IGNORE INTO audit_logs (userId, action, details) VALUES (?, ?, ?)',
          [adminId, 'SYSTEM_INITIALIZED', 'Database seeded with initial data']
        );
      } catch (error) {
        console.error('Error seeding audit log:', error.message);
      }
    }

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
