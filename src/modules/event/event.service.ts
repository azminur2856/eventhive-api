import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IEvent } from "./event.interface";

const createEvent = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getEventById = async (id: number) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    id,
  ]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  const organizerResult = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.organizer_id],
  );

  return {
    ...event,
    organizer: organizerResult.rows[0],
  };
};

const updateEvent = async (
  id: number,
  payload: Partial<IEvent>,
  userId: number,
) => {
  if (Object.keys(payload).length === 0) {
    throw new AppError(400, "At least one field is required to update");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    id,
  ]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only update your own events");
  }

  const { title, description, category, date, location, total_seats, price } =
    payload;

  let newAvailableSeats: number | null = null;

  if (total_seats !== undefined) {
    const soldResult = await pool.query(
      `SELECT SUM(tickets_booked) AS sold FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );
    const sold = Number(soldResult.rows[0].sold);
    newAvailableSeats = total_seats - sold;

    if (newAvailableSeats < 0) {
      throw new AppError(
        400,
        `Total seats cannot be less than tickets already sold (${sold})`,
      );
    }
  }

  const result = await pool.query(
    `UPDATE events
     SET title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         date = COALESCE($4, date),
         location = COALESCE($5, location),
         total_seats = COALESCE($6, total_seats),
         price = COALESCE($7, price),
         available_seats = COALESCE($8, available_seats),
         updated_at = NOW()
     WHERE id = $9
     RETURNING *`,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      newAvailableSeats,
      id,
    ],
  );

  return result.rows[0];
};

const deleteEvent = async (id: number, userId: number) => {
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    id,
  ]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }

  const bookingResult = await pool.query(
    `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [id],
  );

  if (bookingResult.rows.length > 0) {
    throw new AppError(400, "Cannot delete an event that has confirmed bookings");
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [id]);

  return null;
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
