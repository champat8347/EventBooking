const express = require('express');
const { createBooking, cancelBooking, getMyBookings, exportBookings } = require('../controllers/booking.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');
const { bookingLimiter } = require('../middleware/rateLimiter.middleware');

const router = express.Router();

/**
 * @swagger
 * /events/{eventId}/book:
 *   post:
 *     summary: Book a seat at an event
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       201:
 *         description: Booking confirmed
 *       400:
 *         description: No seats available
 *       409:
 *         description: Already booked
 */
router.post('/events/:eventId/book', authenticate, bookingLimiter, createBooking);

/**
 * @swagger
 * /bookings/{id}:
 *   delete:
 *     summary: Cancel a booking
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Booking cancelled
 *       404:
 *         description: Booking not found
 */
router.delete('/bookings/:id', authenticate, cancelBooking);

/**
 * @swagger
 * /bookings/my:
 *   get:
 *     summary: Get current user's bookings
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user bookings
 */
router.get('/bookings/my', authenticate, getMyBookings);

/**
 * @swagger
 * /bookings/export:
 *   get:
 *     summary: Export all bookings as CSV (admin only)
 *     tags: [Bookings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV file download
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */
router.get('/bookings/export', authenticate, requireAdmin, exportBookings);

module.exports = router;
