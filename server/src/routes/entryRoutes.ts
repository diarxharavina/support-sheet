import { Router } from 'express';
import { createEntryController, searchEntriesController } from '../controllers/entryController';
import { requireAuth } from '../middleware/requireAuth';

const router = Router();

router.post('/entries', requireAuth, createEntryController);

router.get('/entries/search', requireAuth, searchEntriesController);

router.get('/entries', (_req, res) => {
   res.json({ message: 'Entries route is working. Use POST to create.' });
});

export default router;
