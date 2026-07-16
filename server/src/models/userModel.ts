import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from '../config/db';

export type User = {
   id: number;
   name: string;
   email: string;
   password_hash: string;
   created_at: Date;
   updated_at: Date;
};

type UserRow = User & RowDataPacket;

export const findUserByEmail = async (email: string): Promise<User | null> => {
   const [rows] = await pool.execute<UserRow[]>(
      `
        SELECT
        id,
        name,
        email,
        password_hash,
        created_at,
        updated_at
        FROM users
        WHERE email = ?
        LIMIT 1
        `,
      [email],
   );

   return rows[0] ?? null;
};

export const createUser = async (
   name: string,
   email: string,
   passwordHash: string,
): Promise<number> => {
   const [result] = await pool.execute<ResultSetHeader>(
      `
        INSERT INTO users (name, email, password_hash)
        VALUES (?, ?, ?)
        `,
      [name, email, passwordHash],
   );

   return result.insertId;
};

export const findUserById = async (id: number): Promise<User | null> => {
   const [rows] = await pool.execute<UserRow[]>(
      `
    SELECT
      id,
      name,
      email,
      password_hash,
      created_at,
      updated_at
    FROM users
    WHERE id = ?
    LIMIT 1
    `,
      [id],
   );

   return rows[0] ?? null;
};
