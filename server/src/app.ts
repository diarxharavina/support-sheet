import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import testRoutes from './routes/testRoutes';
import dbTestRoutes from './routes/dbTestRoutes';
import entryRoutes from './routes/entryRoutes';
import authRoutes from './routes/authRoutes';

const app = express();

app.use(
   cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
   }),
);

app.use(express.json());
app.use(cookieParser());

app.get('/', (_req, res) => {
   res.status(200).json({
      message: 'API is running',
   });
});

app.use('/api', testRoutes);
app.use('/api', dbTestRoutes);
app.use('/api', entryRoutes);
app.use('/api', authRoutes);

export default app;
