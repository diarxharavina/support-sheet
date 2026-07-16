import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

type AuthTokenPayload = {
   userId: number;
   email: string;
};

export type AuthenticatedRequest = Request & {
   user?: AuthTokenPayload;
};

export const requireAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
   try {
      const token = req.cookies.auth_token;

      if (!token) {
         return res.status(401).json({
            message: 'Authentication required.',
         });
      }

      const jwtSecret = process.env.JWT_SECRET;

      if (!jwtSecret) {
         return res.status(500).json({
            message: 'JWT secret is not configured.',
         });
      }

      const decoded = jwt.verify(token, jwtSecret) as AuthTokenPayload;

      req.user = {
         userId: decoded.userId,
         email: decoded.email,
      };

      next();
   } catch {
      return res.status(401).json({
         message: 'Invalid or expired authentication.',
      });
   }
};
