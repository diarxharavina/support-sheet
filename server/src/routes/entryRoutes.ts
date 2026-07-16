import { Router } from "express";
import { createEntryController, searchEntryController } from "../controllers/entryController";

const router = Router()

router.post('/entries', createEntryController)

router.get("/entries/search", searchEntryController);

router.get('/entries', (_req, res) => {
  res.json({ message: 'Entries route is working. Use POST to create.' });
});

export default router