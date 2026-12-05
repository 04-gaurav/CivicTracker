import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Complaint from '../models/Complaint.js';
import ComplaintHistory from '../models/ComplaintHistory.js';
import Notification from '../models/Notification.js';
import Feedback from '../models/Feedback.js';

dotenv.config();

export const seedDatabase = async (force = false) => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/civictracker';
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(mongoURI);
    }

    if (!force) {
      const deptCount = await Department.countDocuments();
      const userCount = await User.countDocuments();
      if (deptCount > 0 && userCount > 0) {
        console.log(`ℹ️ [MongoDB] Database already populated (${deptCount} departments, ${userCount} users). Skipping seed.`);
        return;
      }
    }

    console.log('🌱 Seeding initial CivicTracker data...');

    if (force) {
      // Clear existing data for fresh seed if forced
      await User.deleteMany();
      await Department.deleteMany();
      await Complaint.deleteMany();
      await ComplaintHistory.deleteMany();
      await Notification.deleteMany();
      await Feedback.deleteMany();
    }

    // 1. Create Core Departments
    const departments = await Department.create([
      {
        name: 'Roads & Bridges Department',
        description: 'Pothole remediation, road surfacing, speed breakers, and public bridge repairs.',
        categoryHandled: ['Road Damage / Potholes', 'Public Property Damage'],
      },
      {
        name: 'Sanitation & Solid Waste Management',
        description: 'Garbage dump clearance, commercial bins, street sweeping, and door-to-door collection.',
        categoryHandled: ['Garbage Collection'],
      },
      {
        name: 'Water Supply & Sewerage Board',
        description: 'Clean drinking water distribution, pipeline leak repairs, open drains, and sewage overflow.',
        categoryHandled: ['Water Supply', 'Drainage Problems', 'Sewerage Problems'],
      },
      {
        name: 'Electricity & Streetlighting Cell',
        description: 'Non-functional streetlights, dangling wires, transformer safety, and electrical repairs.',
        categoryHandled: ['Streetlight Issues', 'Electricity Issues'],
      },
      {
        name: 'General Civic Works Department',
        description: 'Encroachments, public park maintenance, and general civic infrastructure defects.',
        categoryHandled: ['Other Civic Issues'],
      },
    ]);

    console.log(`✅ Seeded ${departments.length} Municipal Departments`);

    // 2. Create Users for all 3 Roles
    // Admin User
    const admin = await User.create({
      name: 'Central Municipal Admin',
      email: 'admin@civictracker.gov',
      password: 'Admin@123456',
      phone: '+91 98111 22233',
      address: 'Central Municipal Headquarters, Room 101',
      role: 'admin',
    });

    // Staff User (Roads Department)
    const staff = await User.create({
      name: 'Ramesh Field Officer',
      email: 'staff@civictracker.gov',
      password: 'Staff@123456',
      phone: '+91 98222 33344',
      address: 'Municipal Ward 12 Depot',
      role: 'staff',
      department: departments[0]._id,
    });

    // Link staff member to department
    departments[0].staffMembers.push(staff._id);
    await departments[0].save();

    // Citizen User
    const citizen = await User.create({
      name: 'Ananya Citizen',
      email: 'citizen@civictracker.org',
      password: 'Citizen@123456',
      phone: '+91 98333 44455',
      address: 'Flat 402, Green Valley Apartments, Ward 14',
      role: 'citizen',
    });

    console.log(`✅ Seeded 3 Roles:`);
    console.log(`   - Admin:    admin@civictracker.gov   | Admin@123456`);
    console.log(`   - Staff:    staff@civictracker.gov   | Staff@123456`);
    console.log(`   - Citizen:  citizen@civictracker.org | Citizen@123456`);

    console.log('✨ Database Seeding Completed Successfully!');
  } catch (error) {
    console.error('❌ Seeding Error:', error.message);
  }
};

// If run directly from terminal: `node server/utils/seedData.js`
if (process.argv[1]?.includes('seedData.js')) {
  seedDatabase().then(() => {
    mongoose.connection.close();
    process.exit(0);
  });
}
