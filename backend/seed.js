require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed at least 3 doctors (one with isAvailable: false)
    const doctorCount = await Doctor.countDocuments();
    if (doctorCount === 0) {
      await Doctor.insertMany([
        {
          name: 'Dr. Ananya Sharma',
          specialization: 'Cardiology',
          consultationFee: 500,
          isAvailable: true,
        },
        {
          name: 'Dr. Rohan Patel',
          specialization: 'Dermatology',
          consultationFee: 400,
          isAvailable: true,
        },
        {
          name: 'Dr. Meera Nair',
          specialization: 'Orthopedics',
          consultationFee: 600,
          isAvailable: false,
        },
      ]);
      console.log('Seeded 3 doctors (1 unavailable).');
    } else {
      console.log(`Doctors collection already has ${doctorCount} documents.`);
    }

    // Seed a doctor login account and a sample patient account for testing
    const doctorEmail = 'doctor@medislot.com';
    const existingDocUser = await User.findOne({ email: doctorEmail });
    if (!existingDocUser) {
      const hashedPassword = await bcrypt.hash('doctor123', 10);
      await User.create({
        name: 'Dr. Ananya Sharma',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded doctor user: doctor@medislot.com / doctor123');
    }

    const patientEmail = 'patient@medislot.com';
    const existingPatient = await User.findOne({ email: patientEmail });
    if (!existingPatient) {
      const hashedPassword = await bcrypt.hash('patient123', 10);
      await User.create({
        name: 'Het Kathiriya',
        email: patientEmail,
        password: hashedPassword,
        phone: '9876543211',
        role: 'patient',
      });
      console.log('Seeded patient user: patient@medislot.com / patient123');
    }

    const adminEmail = 'admin@medislot.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Clinic Admin',
        email: adminEmail,
        password: hashedPassword,
        phone: '9876543212',
        role: 'admin',
      });
      console.log('Seeded admin user: admin@medislot.com / admin123');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();

