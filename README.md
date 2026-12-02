# EventHive API

EventHive is a REST API for an event and ticket booking platform.

- **Organizers** create and manage events.
- **Attendees** find events and book tickets.
- The API checks the available seats and calculates the ticket price automatically.

## Links

| | |
| :-- | :-- |
| **Live API** | https://eventhive-api-sigma.vercel.app |
| **GitHub Repository** | https://github.com/azminur2856/eventhive-api |
| **Interview Video** | https://drive.google.com/file/d/1JhvCG7koJ3k10CYLWWT6sDpnqwLFSCno/view?usp=sharing |

## What Can Each User Do?

| Action | Visitor (not logged in) | Attendee | Organizer |
| :-- | :-: | :-: | :-: |
| Sign up and log in | ✅ | – | – |
| See all events, search events, see one event | ✅ | ✅ | ✅ |
| Create an event | ❌ | ❌ | ✅ |
| Update or delete an event | ❌ | ❌ | ✅ (only their own events) |
| Book tickets | ❌ | ✅ | ✅ (not for their own events) |
| See my bookings and cancel a booking | ❌ | ✅ | ✅ |

## Features

- Sign up and log in with a hashed password (bcrypt) and a JWT token
- Two roles: `attendee` (default) and `organizer`
- Organizers can create, update and delete their own events
- Anyone can see all events and search them by title or description
- Ticket booking with seat checking and automatic `total_price`
- Users can see their bookings and cancel them (the seats go back to the event)
- When an organizer changes `total_seats`, the available seats are calculated again
- Request validation with Zod and one central error handler
- Raw SQL with `$1, $2` placeholders only (safe from SQL injection, no ORM)
- Emails are unique, and capital letters do not matter (`Azminur@mail.com` = `azminur@mail.com`)

## Tech Stack

| Technology | Used for |
| :-- | :-- |
| Node.js 24 | Running the server |
| TypeScript | Type safety (`strict` mode) |
| Express 5 | Web framework (route → controller → service) |
| PostgreSQL (NeonDB) | Database, used with the `pg` package (`Pool`) |
| bcryptjs | Hashing passwords (10 salt rounds) |
| jsonwebtoken | Creating and checking JWT tokens |
| Zod | Checking request body, params and query |
| tsup + Vercel | Building and deploying |

## Folder Structure

```text
eventhive-api/
├── src/
│   ├── app.ts                  # Express app, routes, 404 and error handler
│   ├── server.ts               # Starts the server and creates the tables
│   ├── config/
│   │   ├── env.ts              # Environment variables
│   │   ├── db.ts               # PostgreSQL connection pool
│   │   └── initDb.ts           # CREATE TABLE queries
│   ├── middleware/
│   │   ├── auth.middleware.ts  # verifyToken + authorizedRoles
│   │   ├── error.middleware.ts # Global error handler
│   │   └── validateRequest.ts  # Zod validation middleware
│   ├── modules/
│   │   ├── auth/               # signup, login
│   │   ├── event/              # create, list, search, get, update, delete events
│   │   └── booking/            # book tickets, my bookings, cancel booking
│   ├── types/
│   │   ├── index.ts            # Shared types
│   │   └── express.d.ts        # Adds req.user to Express Request
│   └── utils/
│       ├── AppError.ts         # Custom error class
│       ├── sendResponse.ts     # Success response helper
│       ├── jwtHelpers.ts
│       ├── passwordHelpers.ts
│       └── common.validation.ts
├── .env.example
├── tsconfig.json
├── tsup.config.ts
└── vercel.json
```

Each module has 5 files: `*.routes.ts`, `*.controller.ts`, `*.service.ts`, `*.validation.ts` and `*.interface.ts`.

## Run the Project Locally

You need **Node.js 22 or 24** and a **PostgreSQL database** (for example a free [NeonDB](https://neon.tech) project).

**Step 1: Download and install**

```bash
git clone https://github.com/azminur2856/eventhive-api.git
cd eventhive-api
npm install
```

**Step 2: Create a `.env` file** in the project root (copy `.env.example`):

```env
PORT=5000
DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
```

| Variable | What it is |
| :-- | :-- |
| `PORT` | Port for the local server (default `5000`) |
| `DATABASE_URL` | Your PostgreSQL connection string |
| `JWT_SECRET` | Secret key used to sign the JWT tokens |
| `JWT_EXPIRES_IN` | How long a token works, for example `7d` (7 days) |

**Step 3: Start the server**

```bash
npm run dev
```

The server runs on `http://localhost:5000`. On start, it creates the `users`, `events` and `bookings` tables if they do not exist yet.

**Other commands**

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Start the server with auto reload |
| `npm run typecheck` | Check the TypeScript types |
| `npm run build` | Build `dist/server.js` with tsup |
| `npm start` | Run the built server |

## Deploy to Vercel

```bash
npm run build
vercel --prod
```

- Add `DATABASE_URL`, `JWT_SECRET` and `JWT_EXPIRES_IN` in the Vercel project settings (Environment Variables).
- Always run `npm run build` before deploying, because Vercel runs the built `dist/server.js` file.
- Vercel does not create the tables. Run `npm run dev` once on your computer with the same `DATABASE_URL` to create them.

## Quick Start: Try the API in 4 Steps

Base URL: `https://eventhive-api-sigma.vercel.app/api/v1`

1. **Sign up:** `POST /auth/signup` with your name, email and password. Add `"role": "organizer"` if you want to create events.
2. **Log in:** `POST /auth/login`. Copy the `token` from the response.
3. **Add the token** to the header of protected requests: `Authorization: Bearer <token>`
4. **Use the API:** create an event as an organizer (`POST /events`) or book tickets (`POST /bookings`).

**Demo accounts** (already in the live database):

| Name | Email | Password | Role |
| :-- | :-- | :-- | :-- |
| Azminur Rahman | `azminur@eventhive-demo.com` | `demo12345` | organizer |
| Umme Sania Sultana | `sania@eventhive-demo.com` | `demo12345` | attendee |

> All the responses below are **real responses** from the live API, made with these demo accounts.

## Authentication

- After login you get a JWT token. Inside the token there is only `{ "id": <user id>, "role": "<role>" }`.
- Protected endpoints need the token in the `Authorization` header. Both formats work:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Authorization: <JWT_TOKEN>`
- No token, wrong token or expired token → `401 Unauthorized`
- Correct token but not allowed (wrong role or not the owner) → `403 Forbidden`

## Response Format

Every success response looks like this:

```json
{
  "success": true,
  "message": "What happened",
  "data": {}
}
```

Every error response looks like this. The `errors` list is added only for validation errors:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

## Database Tables

**users**

| Column | Rules |
| :-- | :-- |
| `id` | Primary key |
| `name` | Required |
| `email` | Required, unique (capital letters do not matter) |
| `password` | Required, saved as a bcrypt hash, never sent in a response |
| `role` | `attendee` (default) or `organizer` |
| `created_at`, `updated_at` | Set automatically |

**events**

| Column | Rules |
| :-- | :-- |
| `id` | Primary key |
| `title`, `description`, `category`, `location` | Required |
| `date` | Required, date and time of the event |
| `total_seats` | Required, more than 0 |
| `available_seats` | Between 0 and `total_seats` |
| `price` | Required, 0 or more, 2 decimal places |
| `organizer_id` | The user who created the event (`users.id`) |
| `created_at`, `updated_at` | Set automatically |

**bookings**

| Column | Rules |
| :-- | :-- |
| `id` | Primary key |
| `event_id` | The booked event (`events.id`) |
| `attendee_id` | The user who booked (`users.id`) |
| `tickets_booked` | Required, more than 0 |
| `total_price` | `tickets_booked × event price`, 2 decimal places |
| `status` | `confirmed` (default) or `cancelled` |
| `created_at`, `updated_at` | Set automatically |

These rules are checked in two places: in the database (`NOT NULL`, `UNIQUE`, `CHECK`, foreign keys) and in the API (Zod validation).

## API Endpoints

Base URL: `https://eventhive-api-sigma.vercel.app/api/v1`

| # | Method | Endpoint | Who can use it |
| :-- | :-- | :-- | :-- |
| 1 | POST | `/auth/signup` | Everyone |
| 2 | POST | `/auth/login` | Everyone |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events` (optional `?search=`) | Everyone |
| 5 | GET | `/events/:id` | Everyone |
| 6 | PATCH | `/events/:id` | Organizer who created the event |
| 7 | DELETE | `/events/:id` | Organizer who created the event |
| 8 | POST | `/bookings` | Attendee or organizer |
| 9 | GET | `/bookings` | Any logged-in user |
| 10 | PATCH | `/bookings/:id/cancel` | User who made the booking |

---

### 1. Sign Up

`POST /api/v1/auth/signup` · Everyone

Creates a new account. `role` is optional. It can be `attendee` or `organizer`. If you do not send it, the user becomes an `attendee`.

**Request**

```json
{
  "name": "Azminur Rahman",
  "email": "azminur@eventhive-demo.com",
  "password": "demo12345",
  "role": "organizer"
}
```

**Response `201`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Azminur Rahman",
    "email": "azminur@eventhive-demo.com",
    "role": "organizer",
    "created_at": "2026-12-02T16:16:07.854Z",
    "updated_at": "2026-12-02T16:16:07.854Z"
  }
}
```

**Errors**

- `400`: a field is missing or wrong
- `409`: the email is already registered (`AZMINUR@eventhive-demo.com` also counts as the same email)

---

### 2. Log In

`POST /api/v1/auth/login` · Everyone

Checks the email and password and gives back a JWT token.

**Request**

```json
{
  "email": "azminur@eventhive-demo.com",
  "password": "demo12345"
}
```

**Response `200`** (token shortened here)

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Azminur Rahman",
      "email": "azminur@eventhive-demo.com",
      "role": "organizer"
    }
  }
}
```

**Errors**

- `400`: a field is missing or wrong
- `401`: wrong email or wrong password (the same message for both, so nobody can guess which emails exist)

---

### 3. Create Event

`POST /api/v1/events` · Organizer only · `Authorization: Bearer <JWT_TOKEN>`

Creates a new event. `organizer_id` comes from the token, not from the body. `available_seats` starts the same as `total_seats`.

**Request**

```json
{
  "title": "Node.js Beginner Workshop",
  "description": "Learn the basics of Node.js and Express by building a simple REST API.",
  "category": "tech",
  "date": "2027-01-20T10:00:00.000Z",
  "location": "Banani, Dhaka",
  "total_seats": 40,
  "price": 500
}
```

**Response `201`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "Node.js Beginner Workshop",
    "description": "Learn the basics of Node.js and Express by building a simple REST API.",
    "category": "tech",
    "date": "2027-01-20T10:00:00.000Z",
    "location": "Banani, Dhaka",
    "total_seats": 40,
    "available_seats": 40,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "2026-12-02T16:16:37.731Z",
    "updated_at": "2026-12-02T16:16:37.731Z"
  }
}
```

**Errors**

- `400`: a field is missing or wrong
- `401`: no token or a wrong token
- `403`: the user is not an organizer

---

### 4. Get All Events

`GET /api/v1/events` · Everyone

Returns all events, newest first.

Add `?search=` to search in the `title` or `description`. Capital letters do not matter. Example: `GET /api/v1/events?search=node`

**Response `200`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 2,
      "title": "Web Design Basics",
      "description": "A beginner friendly workshop on HTML, CSS and responsive design.",
      "category": "design",
      "date": "2027-02-10T15:00:00.000Z",
      "location": "Mirpur, Dhaka",
      "total_seats": 30,
      "available_seats": 30,
      "price": "300.00",
      "organizer_id": 1,
      "created_at": "2026-12-02T16:16:49.183Z",
      "updated_at": "2026-12-02T16:17:44.629Z"
    },
    {
      "id": 1,
      "title": "Node.js and Express Workshop",
      "description": "Learn the basics of Node.js and Express by building a simple REST API.",
      "category": "tech",
      "date": "2027-01-20T10:00:00.000Z",
      "location": "Banani, Dhaka",
      "total_seats": 50,
      "available_seats": 48,
      "price": "500.00",
      "organizer_id": 1,
      "created_at": "2026-12-02T16:16:37.731Z",
      "updated_at": "2026-12-02T16:17:31.850Z"
    }
  ]
}
```

**Response `200` with `?search=node`** (only the matching event)

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "Node.js and Express Workshop",
      "description": "Learn the basics of Node.js and Express by building a simple REST API.",
      "category": "tech",
      "date": "2027-01-20T10:00:00.000Z",
      "location": "Banani, Dhaka",
      "total_seats": 50,
      "available_seats": 48,
      "price": "500.00",
      "organizer_id": 1,
      "created_at": "2026-12-02T16:16:37.731Z",
      "updated_at": "2026-12-02T16:17:31.850Z"
    }
  ]
}
```

If nothing matches, you still get `200` with `"data": []`.

---

### 5. Get One Event

`GET /api/v1/events/:id` · Everyone

Returns one event, together with the organizer's details.

**Response `200`** for `GET /api/v1/events/1`

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Node.js and Express Workshop",
    "description": "Learn the basics of Node.js and Express by building a simple REST API.",
    "category": "tech",
    "date": "2027-01-20T10:00:00.000Z",
    "location": "Banani, Dhaka",
    "total_seats": 50,
    "available_seats": 48,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "2026-12-02T16:16:37.731Z",
    "updated_at": "2026-12-02T16:17:31.850Z",
    "organizer": {
      "id": 1,
      "name": "Azminur Rahman",
      "email": "azminur@eventhive-demo.com"
    }
  }
}
```

**Errors**

- `400`: the id is not a valid number
- `404`: the event does not exist

---

### 6. Update Event

`PATCH /api/v1/events/:id` · Only the organizer who created the event · `Authorization: Bearer <JWT_TOKEN>`

Changes only the fields you send. You can send `title`, `description`, `category`, `date`, `location`, `total_seats` and `price`. At least one field is needed.

**Seat rule:** when `total_seats` changes, `available_seats = new total_seats - tickets already sold`.
In this example the event had 40 seats and 2 tickets were sold. After changing `total_seats` to 50, `available_seats` became **50 - 2 = 48**. If the new total is less than the tickets already sold, the API returns `400`.

Changing the `price` does not change the `total_price` of bookings that already exist.

**Request** for `PATCH /api/v1/events/1`

```json
{
  "title": "Node.js and Express Workshop",
  "total_seats": 50
}
```

**Response `200`**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "Node.js and Express Workshop",
    "description": "Learn the basics of Node.js and Express by building a simple REST API.",
    "category": "tech",
    "date": "2027-01-20T10:00:00.000Z",
    "location": "Banani, Dhaka",
    "total_seats": 50,
    "available_seats": 48,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "2026-12-02T16:16:37.731Z",
    "updated_at": "2026-12-02T16:17:31.850Z"
  }
}
```

**Errors**

- `400`: a field is wrong, the body is empty, or `total_seats` is less than the tickets already sold
- `401`: no token or a wrong token
- `403`: the user is not the organizer who created this event
- `404`: the event does not exist

---

### 7. Delete Event

`DELETE /api/v1/events/:id` · Only the organizer who created the event · `Authorization: Bearer <JWT_TOKEN>`

Deletes an event. An event that has `confirmed` bookings cannot be deleted. Its `cancelled` bookings are deleted together with the event.

**Response `200`** for `DELETE /api/v1/events/3`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Errors**

- `400`: the event has confirmed bookings
- `401`: no token or a wrong token
- `403`: the user is not the organizer who created this event
- `404`: the event does not exist

---

### 8. Book Tickets

`POST /api/v1/bookings` · Attendee or organizer · `Authorization: Bearer <JWT_TOKEN>`

Books tickets for an event. The API checks these rules in order:

1. The event must exist → otherwise `404`
2. An organizer cannot book their own event → `403`
3. The event date must not be in the past → otherwise `400`
4. There must be enough available seats → otherwise `400`
5. `total_price = event price × tickets_booked` (here `500.00 × 2 = 1000.00`)
6. The seats are taken from `available_seats`, and the booking is saved as `confirmed`

**Request** (logged in as Umme Sania Sultana)

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Response `201`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed",
    "created_at": "2026-12-02T16:17:23.452Z",
    "updated_at": "2026-12-02T16:17:23.452Z"
  }
}
```

**Errors**

- `400`: a field is wrong, not enough seats, or the event already happened
- `401`: no token or a wrong token
- `403`: an organizer is trying to book their own event
- `404`: the event does not exist

---

### 9. Get My Bookings

`GET /api/v1/bookings` · Any logged-in user · `Authorization: Bearer <JWT_TOKEN>`

Returns only the bookings of the logged-in user, newest first. Each booking includes some details of its event.

**Response `200`** (logged in as Umme Sania Sultana)

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 2,
      "event": {
        "id": 2,
        "title": "Web Design Basics",
        "date": "2027-02-10T15:00:00.000Z",
        "location": "Mirpur, Dhaka"
      },
      "tickets_booked": 1,
      "total_price": "300.00",
      "status": "cancelled",
      "created_at": "2026-12-02T16:17:38.238Z"
    },
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "Node.js and Express Workshop",
        "date": "2027-01-20T10:00:00.000Z",
        "location": "Banani, Dhaka"
      },
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "created_at": "2026-12-02T16:17:23.452Z"
    }
  ]
}
```

If the user has no bookings, you still get `200` with `"data": []`.

**Errors**

- `401`: no token or a wrong token

---

### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` · Only the user who made the booking · `Authorization: Bearer <JWT_TOKEN>`

Cancels a booking. The API checks these rules in order:

1. The booking must exist → otherwise `404`
2. The booking must belong to the logged-in user → otherwise `403`
3. The booking must not be cancelled already → otherwise `409`
4. The event must not have started yet → otherwise `400`
5. The status becomes `cancelled`, and the tickets go back to the event's `available_seats`

**Response `200`** for `PATCH /api/v1/bookings/2/cancel`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 2,
    "event_id": 2,
    "attendee_id": 2,
    "tickets_booked": 1,
    "total_price": "300.00",
    "status": "cancelled",
    "created_at": "2026-12-02T16:17:38.238Z",
    "updated_at": "2026-12-02T16:17:44.627Z"
  }
}
```

**Errors**

- `400`: the id is not a valid number, or the event already started
- `401`: no token or a wrong token
- `403`: the booking belongs to another user
- `404`: the booking does not exist
- `409`: the booking is already cancelled

## Error Examples

These are real error responses from the live API.

**`400` Validation error** (booking with `"tickets_booked": 0`)

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

**`401` No token** (creating an event without the `Authorization` header)

```json
{
  "success": false,
  "message": "Unauthorized: token not found"
}
```

**`403` Wrong role** (an attendee trying to create an event)

```json
{
  "success": false,
  "message": "Forbidden: you do not have permission"
}
```

**`404` Not found** (`GET /api/v1/events/999`)

```json
{
  "success": false,
  "message": "Event not found"
}
```

**`409` Email already registered** (signing up again with `AZMINUR@eventhive-demo.com`)

```json
{
  "success": false,
  "message": "Email already registered"
}
```

## HTTP Status Codes

| Code | Meaning |
| :-- | :-- |
| `200` | Success (GET, PATCH, DELETE) |
| `201` | Something new was created |
| `400` | Wrong input, validation error or a business rule failed |
| `401` | No token, wrong token or expired token |
| `403` | Not allowed (wrong role or not the owner) |
| `404` | Not found |
| `409` | Email already registered or booking already cancelled |
| `500` | Unexpected server error |
