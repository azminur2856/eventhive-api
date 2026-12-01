import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import { passwordHelpers } from "../../utils/passwordHelpers";
import type { IUser } from "./auth.interface";

const signup = async (payload: IUser) => {
  const { name, email, password, role = "attendee" } = payload;

  const existingUser = await pool.query(`SELECT id FROM users WHERE email = $1`, [
    email,
  ]);

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await passwordHelpers.hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role],
  );

  return result.rows[0];
};

export const authService = { signup };
