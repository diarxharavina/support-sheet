import express from 'express';
import cors from 'cors';
import testRoutes from './routes/testRoutes';
import dbTestRoutes from './routes/dbTestRoutes';
import entryRoutes from './routes/entryRoutes';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
   res.status(200).json({
      message: 'API is running',
   });
});

app.use('/api', testRoutes);
app.use('/api', dbTestRoutes);
app.use('/api', entryRoutes);

export default app;
