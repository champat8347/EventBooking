const { validationResult } = require('express-validator');
const Event = require('../models/event.model');

const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, date, capacity } = req.body;
    const event = await Event.create({ name, date, capacity, createdBy: req.user._id });
    res.status(201).json({ message: 'Event created', event });
  } catch (err) {
    next(err);
  }
};

const getEvents = async (req, res, next) => {
  try {
    const { start, end, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (start || end) {
      filter.date = {};
      if (start) filter.date.$gte = new Date(start);
      if (end) filter.date.$lte = new Date(end);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [events, total] = await Promise.all([
      Event.find(filter).skip(skip).limit(parseInt(limit)).sort({ date: 1 }),
      Event.countDocuments(filter),
    ]);

    res.json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
      events,
    });
  } catch (err) {
    next(err);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const { name, date, capacity } = req.body;

    if (capacity !== undefined) {
      const booked = event.capacity - event.availableSeats;
      if (capacity < booked) {
        return res.status(400).json({ message: `Capacity cannot be less than booked seats (${booked})` });
      }
      event.availableSeats = capacity - booked;
      event.capacity = capacity;
    }
    if (name !== undefined) event.name = name;
    if (date !== undefined) event.date = date;

    await event.save();
    res.json({ message: 'Event updated', event });
  } catch (err) {
    next(err);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createEvent, getEvents, updateEvent, deleteEvent };
