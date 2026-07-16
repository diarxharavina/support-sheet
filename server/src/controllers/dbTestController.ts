import { Request, Response } from 'express';
import pool from '../config/db';

export const testDatabaseConnection = async (_req: Request, res: Response): Promise<void> => {
   try {
      const [rows] = await pool.query('SELECT 1 AS db_status');

      res.status(200).json({
         message: 'Database connection works',
         result: rows,
      });
   } catch (error) {
      console.error('Database connection error:', error);

      res.status(500).json({
         message: 'Database connection failed',
      });
   }
};
