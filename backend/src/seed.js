require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user.model');
const Event = require('./models/event.model');
const Booking = require('./models/booking.model');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Event.deleteMany(), Booking.deleteMany()]);
  console.log('Cleared existing data');

  // Create users
  const adminUser = await User.create({
    name: 'Admin User',
    email: 'admin@eventbook.com',
    password: 'admin123',
    role: 'admin',
  });

  const regularUser = await User.create({
    name: 'John Doe',
    email: 'john@example.com',
    password: 'user1234',
    role: 'user',
  });

  console.log('Created users');

  // Create events (mix of upcoming and past)
  const now = new Date();
  const day = (n) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

  const events = await Event.insertMany([
    { name: 'Tech Conference 2026',      date: day(5),   capacity: 200, availableSeats: 198, createdBy: adminUser._id },
    { name: 'React & Node Workshop',     date: day(12),  capacity: 50,  availableSeats: 47,  createdBy: adminUser._id },
    { name: 'Startup Pitch Night',       date: day(18),  capacity: 100, availableSeats: 99,  createdBy: adminUser._id },
    { name: 'UI/UX Design Summit',       date: day(25),  capacity: 150, availableSeats: 150, createdBy: adminUser._id },
    { name: 'AI & Machine Learning Expo',date: day(30),  capacity: 300, availableSeats: 295, createdBy: adminUser._id },
    { name: 'DevOps Bootcamp',           date: day(45),  capacity: 60,  availableSeats: 60,  createdBy: adminUser._id },
    { name: 'Cybersecurity Forum',       date: day(60),  capacity: 120, availableSeats: 120, createdBy: adminUser._id },
    { name: 'Open Source Hackathon',     date: day(75),  capacity: 80,  availableSeats: 80,  createdBy: adminUser._id },
    { name: 'Cloud Computing Summit',    date: day(90),  capacity: 250, availableSeats: 250, createdBy: adminUser._id },
  ]);

  console.log(`Created ${events.length} events`);

  // Book the first 2 upcoming events for John (so the upcoming strip shows)
  await Booking.create({ user: regularUser._id, event: events[0]._id });
  await Booking.create({ user: regularUser._id, event: events[1]._id });

  // Decrement available seats for those 2
  await Event.findByIdAndUpdate(events[0]._id, { $inc: { availableSeats: -1 } });
  await Event.findByIdAndUpdate(events[1]._id, { $inc: { availableSeats: -1 } });

  console.log('Created 2 bookings for John Doe');
  console.log('\n✅ Seed complete!\n');
  console.log('  Admin  → admin@eventbook.com  / admin123');
  console.log('  User   → john@example.com     / user1234\n');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
