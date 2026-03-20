# Mini Event Booking System

A RESTful API for browsing events, booking tickets, and recording attendance. Built with Node.js, Express, Sequelize, and MySQL.

---

## Tech Stack

| Layer        | Choice               |
|--------------|----------------------|
| Runtime      | Node.js 20           |
| Framework    | Express.js           |
| ORM          | Sequelize 6          |
| Database     | MySQL 8              |
| Validation   | express-validator    |
| Unique Codes | nanoid               |
| Docs         | swagger-ui-express   |
| Container    | Docker + Compose     |

---

## Project Structure

```
event-booking/
├── src/
│   ├── config/
│   │   └── database.js          # Sequelize connection
│   ├── models/
│   │   ├── index.js             # Associations
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Booking.js
│   │   └── EventAttendance.js
│   ├── controllers/
│   │   ├── eventController.js
│   │   └── bookingController.js
│   ├── routes/
│   │   ├── eventRoutes.js
│   │   └── bookingRoutes.js
│   ├── middlewares/
│   │   ├── validate.js          # express-validator rules
│   │   └── errorHandler.js      # global error handler + asyncHandler
│   └── app.js
├── swagger.yaml                 # OpenAPI 3.0 spec
├── schema.sql                   # DB schema + seed data
├── postman_collection.json      # Postman collection
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Option A — Run with Docker (Recommended, One Click)

Requires: Docker + Docker Compose

```bash
git clone <repo-url>
cd event-booking
docker compose up --build
```

That's it. The database is initialized automatically from `schema.sql`.

- API: http://localhost:3000
- Swagger UI: http://localhost:3000/api-docs

To stop:
```bash
docker compose down
```

To wipe the database volume and start fresh:
```bash
docker compose down -v
```

---

## Option B — Run Locally

### Prerequisites
- Node.js 20+
- MySQL 8 running locally

### 1. Clone and install

```bash
git clone <repo-url>
cd event-booking
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
```

Edit `.env` with your MySQL credentials:
```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_booking
DB_USER=root
DB_PASSWORD=yourpassword
PORT=3000
```

### 3. Set up the database

```bash
mysql -u root -p < schema.sql
```

This creates the `event_booking` database, all tables, and seeds 3 sample users.

### 4. Start the server

```bash
npm start
# or for development with auto-reload:
npm run dev
```

Server starts at http://localhost:3000

---

## API Endpoints

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|--------------------------------------|
| GET    | /events                     | List all upcoming events             |
| POST   | /events                     | Create a new event                   |
| POST   | /bookings                   | Book a ticket (transaction-safe)     |
| GET    | /users/:id/bookings         | Get all bookings for a user          |
| POST   | /events/:id/attendance      | Record attendance via booking code   |
| GET    | /health                     | Health check                         |
| GET    | /api-docs                   | Swagger UI documentation             |

---

## API Documentation

Swagger UI is available at:

```
http://localhost:3000/api-docs
```

The raw spec is at `swagger.yaml`.

---

## Postman Collection

Import `postman_collection.json` into Postman.

The collection uses variables (`base_url`, `event_id`, `user_id`, `booking_code`). The **Create Event** and **Book a Ticket** requests automatically set these variables via test scripts so the rest of the flow works out of the box.

**Recommended flow:**
1. Create Event → captures `event_id`
2. Book a Ticket (user_id = 1, 2, or 3 from seed data) → captures `booking_code`
3. Get User Bookings
4. Record Attendance → uses `booking_code`

---

## Race Condition Handling

The booking endpoint uses a MySQL transaction with `SELECT ... FOR UPDATE`:

```js
const event = await Event.findOne({
  where: { id: event_id },
  lock: t.LOCK.UPDATE,
  transaction: t
});
```

This locks the event row for the duration of the transaction. If two requests arrive simultaneously, one waits until the first transaction commits. The ticket count is then decremented atomically, preventing overselling.

---

## Database Schema

### users
| Column    | Type           | Notes        |
|-----------|----------------|--------------|
| id        | INT UNSIGNED   | PK           |
| name      | VARCHAR(100)   |              |
| email     | VARCHAR(150)   | UNIQUE       |

### events
| Column            | Type         | Notes               |
|-------------------|--------------|---------------------|
| id                | INT UNSIGNED | PK                  |
| title             | VARCHAR(200) |                     |
| description       | TEXT         | nullable            |
| date              | DATETIME     | indexed             |
| total_capacity    | INT UNSIGNED |                     |
| remaining_tickets | INT UNSIGNED | decremented on book |

### bookings
| Column       | Type         | Notes                     |
|--------------|--------------|---------------------------|
| id           | INT UNSIGNED | PK                        |
| user_id      | INT UNSIGNED | FK → users                |
| event_id     | INT UNSIGNED | FK → events               |
| booking_date | DATETIME     |                           |
| booking_code | VARCHAR(20)  | UNIQUE, nanoid-generated  |

Composite unique key on `(user_id, event_id)` prevents duplicate bookings at the DB level.

### event_attendance
| Column     | Type         | Notes               |
|------------|--------------|---------------------|
| id         | INT UNSIGNED | PK                  |
| event_id   | INT UNSIGNED | FK → events         |
| booking_id | INT UNSIGNED | FK → bookings, UNIQUE |
| user_id    | INT UNSIGNED | FK → users          |
| entry_time | DATETIME     |                     |

---

## Error Response Format

All errors follow a consistent structure:

```json
{
  "success": false,
  "message": "Human readable message",
  "errors": [
    { "field": "total_capacity", "message": "Capacity must be a positive integer" }
  ]
}
```

`errors` array is only present on 422 validation failures.

---

## Seed Data

`schema.sql` seeds 3 users for testing:

| id | name          | email               |
|----|---------------|---------------------|
| 1  | Alice Johnson | alice@example.com   |
| 2  | Bob Smith     | bob@example.com     |
| 3  | Carol White   | carol@example.com   |
