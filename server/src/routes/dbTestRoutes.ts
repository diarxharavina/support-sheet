import { Router } from 'express';
import { testDatabaseConnection } from '../controllers/dbTestController';

const router = Router();

router.get('/db-test', testDatabaseConnection);

export default router;
