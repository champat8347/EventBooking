# Event Booking System — Backend

REST API built with Node.js, Express, MongoDB, and JWT authentication.

## Setup

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)

### Install & Run

```bash
cd backend
npm install
cp .env.example .env   # fill in your values
npm run dev            # development with nodemon
npm start              # production
```

### Environment Variables

| Variable        | Description                        | Example                              |
|-----------------|------------------------------------|--------------------------------------|
| PORT            | Server port                        | 5000                                 |
| MONGODB_URI     | MongoDB connection string          | mongodb://localhost:27017/event_booking |
| JWT_SECRET      | Secret key for JWT signing         | supersecretkey                       |
| JWT_EXPIRES_IN  | JWT expiry duration                | 7d                                   |

---

## API Documentation

Swagger UI is available at: `http://localhost:5000/api-docs`

---

## Endpoints

### Auth
| Method | Endpoint       | Description              | Auth     |
|--------|----------------|--------------------------|----------|
| POST   | /api/register  | Register a new user      | Public   |
| POST   | /api/login     | Login, returns JWT token | Public   |

### Events
| Method | Endpoint          | Description                        | Auth       |
|--------|-------------------|------------------------------------|------------|
| POST   | /api/events       | Create event                       | Admin only |
| GET    | /api/events       | List events (filter + pagination)  | Public     |
| PUT    | /api/events/:id   | Update event                       | Admin only |
| DELETE | /api/events/:id   | Delete event                       | Admin only |

### Bookings
| Method | Endpoint                    | Description                  | Auth       |
|--------|-----------------------------|------------------------------|------------|
| POST   | /api/events/:eventId/book   | Book a seat                  | User/Admin |
| DELETE | /api/bookings/:id           | Cancel a booking             | User/Admin |
| GET    | /api/bookings/my            | Get my bookings              | User/Admin |
| GET    | /api/bookings/export        | Export all bookings as CSV   | Admin only |

---

## Query Parameters for GET /api/events

| Param  | Type   | Description                        |
|--------|--------|------------------------------------|
| start  | date   | Filter from date (YYYY-MM-DD)      |
| end    | date   | Filter to date (YYYY-MM-DD)        |
| page   | int    | Page number (default: 1)           |
| limit  | int    | Results per page (default: 10)     |

Example: `GET /api/events?start=2024-01-01&end=2024-12-31&page=1&limit=5`

---

## Roles

- `user` (default): Can view events and manage their own bookings.
- `admin`: Can create, update, delete events and export bookings CSV.

To create an admin, pass `"role": "admin"` in the register request body.

---

## Rate Limiting

- `POST /api/login` — 10 requests per 15 minutes per IP
- `POST /api/register` — 20 requests per hour per IP

---

## Project Structure

```
src/
├── config/         # DB connection, Swagger config
├── controllers/    # Route handlers
├── middleware/     # Auth, rate limiting
├── models/         # Mongoose schemas
├── routes/         # Express routers (with Swagger JSDoc)
├── app.js          # Express app setup
└── server.js       # Entry point
```
