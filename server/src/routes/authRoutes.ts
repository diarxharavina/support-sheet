import { Router } from 'express';
import {
   getCurrentUserController,
   loginUserController,
   logoutUserController,
   registerUserController,
} from '../controllers/authController';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

router.post('/auth/login', loginUserController);
router.post('/auth/register', registerUserController);
router.get('/auth/me', requireAuth, getCurrentUserController);
router.post('/auth/logout', logoutUserController);

export default router;
