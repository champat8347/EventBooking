const { Parser } = require('json2csv');
const Booking = require('../models/booking.model');
const Event = require('../models/event.model');

const createBooking = async (req, res, next) => {
  try {
    // Atomically decrement only if seats are available — prevents race conditions
    const event = await Event.findOneAndUpdate(
      { _id: req.params.eventId, availableSeats: { $gt: 0 } },
      { $inc: { availableSeats: -1 } },
      { new: true }
    );

    if (!event) {
      // Check if event exists at all to give the right error
      const exists = await Event.exists({ _id: req.params.eventId });
      if (!exists) return res.status(404).json({ message: 'Event not found' });
      return res.status(400).json({ message: 'No seats available' });
    }

    const booking = await Booking.create({ user: req.user._id, event: event._id });
    res.status(201).json({ message: 'Booking confirmed', booking });
  } catch (err) {
    if (err.code === 11000) {
      // Rolled back the seat decrement since booking failed
      await Event.findByIdAndUpdate(req.params.eventId, { $inc: { availableSeats: 1 } });
      return res.status(409).json({ message: 'You have already booked this event' });
    }
    next(err);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    await booking.deleteOne();
    await Event.findByIdAndUpdate(booking.event, { $inc: { availableSeats: 1 } });

    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    next(err);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id }).populate('event', 'name date availableSeats');
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
};

const exportBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('event', 'name date');

    const data = bookings.map((b) => ({
      bookingId: b._id.toString(),
      userName: b.user?.name || '',
      userEmail: b.user?.email || '',
      eventName: b.event?.name || '',
      eventDate: b.event?.date ? new Date(b.event.date).toISOString().split('T')[0] : '',
      bookedAt: b.createdAt.toISOString(),
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('bookings.csv');
    res.send(csv);
  } catch (err) {
    next(err);
  }
};

module.exports = { createBooking, cancelBooking, getMyBookings, exportBookings };
