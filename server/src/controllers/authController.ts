import type { Request, Response } from 'express';
import { loginUserService, registerUserService } from '../services/authService';
import type { AuthenticatedRequest } from '../middleware/requireAuth';
import { findUserById } from '../models/userModel';

export const registerUserController = async (req: Request, res: Response) => {
   try {
      const { name, email, password } = req.body;

      const user = await registerUserService({
         name,
         email,
         password,
      });

      return res.status(201).json({
         message: 'User registered successfully.',
         user,
      });
   } catch (error) {
      console.error('Register user error:', error);

      if (error instanceof Error) {
         const statusCode =
            error.message === 'An account with this email already exists.' ? 409 : 400;

         return res.status(statusCode).json({
            message: error.message,
         });
      }

      return res.status(500).json({
         message: 'Server error.',
      });
   }
};

export const loginUserController = async (req: Request, res: Response) => {
   try {
      const { email, password } = req.body;

      const { token, user } = await loginUserService({
         email,
         password,
      });

      const isProduction = process.env.NODE_ENV === 'production';

      res.cookie('auth_token', token, {
         httpOnly: true,
         secure: isProduction,
         sameSite: isProduction ? 'none' : 'lax',
         maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.status(200).json({
         message: 'Login successful.',
         user,
      });
   } catch (error) {
      console.error('Login error:', error);

      if (error instanceof Error) {
         const statusCode = error.message === 'JWT secret is not configured.' ? 500 : 401;

         return res.status(statusCode).json({
            message: error.message,
         });
      }

      return res.status(500).json({
         message: 'Server error.',
      });
   }
};

export const getCurrentUserController = async (req: AuthenticatedRequest, res: Response) => {
   try {
      const userId = req.user?.userId;

      if (!userId) {
         return res.status(401).json({
            message: 'Authentication required.',
         });
      }

      const user = await findUserById(userId);

      if (!user) {
         return res.status(404).json({
            message: 'User not found.',
         });
      }

      return res.status(200).json({
         user: {
            id: user.id,
            name: user.name,
            email: user.email,
         },
      });
   } catch (error) {
      console.error('Get current user error:', error);

      return res.status(500).json({
         message: 'Server error.',
      });
   }
};

export const logoutUserController = (_req: Request, res: Response) => {
   const isProduction = process.env.NODE_ENV === 'production';

   res.clearCookie('auth_token', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
   });

   return res.status(200).json({
      message: 'Logout successful.',
   });
};
