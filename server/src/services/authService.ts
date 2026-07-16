import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { createUser, findUserByEmail } from '../models/userModel';

type RegisterInput = {
   name: string;
   email: string;
   password: string;
};

type LoginInput = {
   email: string;
   password: string;
};

export const registerUserService = async ({ name, email, password }: RegisterInput) => {
   const cleanedName = name?.trim();
   const cleanedEmail = email?.trim().toLowerCase();

   if (!cleanedName) {
      throw new Error('Name is required.');
   }

   if (!cleanedEmail) {
      throw new Error('Email is required.');
   }

   if (!password) {
      throw new Error('Password is required.');
   }

   if (password.length < 8) {
      throw new Error('Password must contain at least 8 characters.');
   }

   const existingUser = await findUserByEmail(cleanedEmail);

   if (existingUser) {
      throw new Error('An account with this email already exists.');
   }

   const passwordHash = await argon2.hash(password);

   const userId = await createUser(cleanedName, cleanedEmail, passwordHash);

   return {
      id: userId,
      name: cleanedName,
      email: cleanedEmail,
   };
};

export const loginUserService = async ({ email, password }: LoginInput) => {
   const cleanedEmail = email?.trim().toLowerCase();

   if (!cleanedEmail || !password) {
      throw new Error('Email and password are required.');
   }

   const user = await findUserByEmail(cleanedEmail);

   if (!user) {
      throw new Error('Invalid email or password.');
   }

   const passwordMatches = await argon2.verify(user.password_hash, password);

   if (!passwordMatches) {
      throw new Error('Invalid email or password.');
   }

   const jwtSecret = process.env.JWT_SECRET;

   if (!jwtSecret) {
      throw new Error('JWT secret is not configured.');
   }

   const token = jwt.sign(
      {
         userId: user.id,
         email: user.email,
      },
      jwtSecret,
      {
         expiresIn: '7d',
      },
   );

   return {
      token,
      user: {
         id: user.id,
         name: user.name,
         email: user.email,
      },
   };
};
