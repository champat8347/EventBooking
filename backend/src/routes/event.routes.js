const express = require('express');
const { body } = require('express-validator');
const { createEvent, getEvents, updateEvent, deleteEvent } = require('../controllers/event.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

/**
 * @swagger
 * /events:
 *   post:
 *     summary: Create a new event (admin only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, date, capacity]
 *             properties:
 *               name:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               capacity:
 *                 type: integer
 *                 minimum: 1
 *     responses:
 *       201:
 *         description: Event created
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.post(
  '/events',
  authenticate,
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Event name is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  ],
  createEvent
);

/**
 * @swagger
 * /events:
 *   get:
 *     summary: Get all events with optional filtering and pagination
 *     tags: [Events]
 *     parameters:
 *       - in: query
 *         name: start
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter events from this date
 *       - in: query
 *         name: end
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter events up to this date
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of events
 */
router.get('/events', getEvents);

/**
 * @swagger
 * /events/{id}:
 *   put:
 *     summary: Update an event (admin only)
 *     tags: [Events]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               capacity:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Event updated
 *       404:
 *         description: Event not found
 */
router.put(
  '/events/:id',
  authenticate,
  requireAdmin,
  [
    body('date').optional().isISO8601().withMessage('Valid date is required'),
    body('capacity').optional().isInt({ min: 1 }).withMessage('Capacity must be a positive integer'),
  ],
  updateEvent
);

/**
 * @swagger
 * /events/{id}:
 *   delete:
 *     summary: Delete an event (admin only)
 *     tags: [Events]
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
 *         description: Event deleted
 *       404:
 *         description: Event not found
 */
router.delete('/events/:id', authenticate, requireAdmin, deleteEvent);

module.exports = router;
