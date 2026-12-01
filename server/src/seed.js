require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Item = require('./models/Item');

async function seedDatabase() {
  try {
    await connectDB();
    console.log('Connected to MongoDB. Seeding data...');

    // Clear existing sample data so re-running `npm run seed` is clean
    await Item.deleteMany({});
    await User.deleteMany({});

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@campus.edu')
      .trim()
      .toLowerCase();

    const admin = await User.create({
      name: 'Campus Security Desk',
      email: adminEmail,
      password: 'admin123',
      role: 'admin',
    });

    const aarav = await User.create({
      name: 'Aarav Patel',
      email: 'aarav@campus.edu',
      password: 'student123',
      role: 'student',
    });

    const priya = await User.create({
      name: 'Priya Sharma',
      email: 'priya@campus.edu',
      password: 'student123',
      role: 'student',
    });

    const now = Date.now();
    const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);

    const sampleItems = [
      {
        type: 'lost',
        title: 'Casio fx-991EX Scientific Calculator',
        description:
          'Left my black Casio scientific calculator on the back desk after the 10 AM Engineering Math quiz. Has a small blue sticker on the back cover.',
        category: 'electronics',
        location: 'Lecture Hall 3',
        date: hoursAgo(2),
        contactInfo: 'aarav@campus.edu / +91 98765 43210',
        status: 'active',
        user: aarav._id,
        createdAt: hoursAgo(2),
      },
      {
        type: 'found',
        title: 'Student ID Card - Rohan Verma (CS)',
        description:
          'Found a blue lanyard with a Computer Science student ID card on a table near the coffee counter. Handed it in at the main security desk.',
        category: 'ID card',
        location: 'Canteen',
        date: hoursAgo(4),
        contactInfo: 'Main Security Desk (Gate 1) or admin@campus.edu',
        status: 'active',
        user: admin._id,
        createdAt: hoursAgo(4),
      },
      {
        type: 'found',
        title: 'Silver Milton Thermosteel Water Bottle',
        description:
          'Found a 1-liter silver insulated bottle near the quiet reading section on the 2nd floor.',
        category: 'bottle',
        location: 'Library',
        date: hoursAgo(7),
        contactInfo: 'WhatsApp: +91 91234 56789',
        status: 'active',
        user: priya._id,
        createdAt: hoursAgo(7),
      },
      {
        type: 'lost',
        title: 'Introduction to Algorithms (CLRS 4th Ed)',
        description:
          'Thick hardcover textbook with yellow sticky notes inside Chapters 4 and 15. My name is written on the inside front cover.',
        category: 'books',
        location: 'Computer Lab',
        date: hoursAgo(12),
        contactInfo: 'aarav@campus.edu',
        status: 'active',
        user: aarav._id,
        createdAt: hoursAgo(12),
      },
      {
        type: 'found',
        title: 'White Wireless Earbuds Charging Case',
        description:
          'Found an earbuds charging case (no earbuds inside, LED still blinks) next to bench 4 in the Physics Lab.',
        category: 'electronics',
        location: 'Science Lab',
        date: hoursAgo(18),
        contactInfo: 'priya@campus.edu',
        status: 'active',
        user: priya._id,
        createdAt: hoursAgo(18),
      },
      {
        type: 'lost',
        title: 'Navy Blue Zip-Up Hoodie (Size M)',
        description:
          'Forgot my navy blue cotton hoodie on the bleachers during the evening basketball practice.',
        category: 'clothing',
        location: 'Sports Complex',
        date: hoursAgo(26),
        contactInfo: 'Call/Text: +91 99887 76655',
        status: 'active',
        user: priya._id,
        createdAt: hoursAgo(26),
      },
      {
        type: 'found',
        title: 'Black Leather Keychain with 3 Keys',
        description:
          'Turned in to the Campus Security Desk. Includes a hostel room key with tag #204 and a small bike key.',
        category: 'other',
        location: 'Main Block',
        date: hoursAgo(34),
        contactInfo: 'Security Desk Room 101 (9 AM - 6 PM)',
        status: 'active',
        user: admin._id,
        createdAt: hoursAgo(34),
      },
      {
        type: 'lost',
        title: 'Black Matte Hydroflask Water Bottle',
        description:
          'Has a tiny dent near the bottom and a space shuttle sticker. Last seen outside Auditorium Exit B.',
        category: 'bottle',
        location: 'Auditorium',
        date: hoursAgo(48),
        contactInfo: 'aarav@campus.edu',
        status: 'active',
        user: aarav._id,
        createdAt: hoursAgo(48),
      },
      {
        type: 'found',
        title: 'Spiral Notebook - Organic Chemistry Notes',
        description:
          'Green spiral-bound notebook left at the back of Seminar Room 2.',
        category: 'books',
        location: 'Science Lab',
        date: hoursAgo(60),
        contactInfo: 'priya@campus.edu',
        status: 'resolved',
        user: priya._id,
        createdAt: hoursAgo(60),
      },
      {
        type: 'lost',
        title: 'Library Access Card & Bus Pass',
        description:
          'Clear plastic sleeve containing my library card and city bus pass. Returned safely!',
        category: 'ID card',
        location: 'Library',
        date: hoursAgo(72),
        contactInfo: 'aarav@campus.edu',
        status: 'resolved',
        user: aarav._id,
        createdAt: hoursAgo(72),
      },
    ];

    await Item.insertMany(sampleItems);

    console.log('Seed complete!');
    console.log(`- Admin account: ${admin.email} / admin123`);
    console.log(`- Student account 1: ${aarav.email} / student123`);
    console.log(`- Student account 2: ${priya.email} / student123`);
    console.log(`- Created ${sampleItems.length} sample items (8 active, 2 resolved).`);
  } catch (err) {
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
