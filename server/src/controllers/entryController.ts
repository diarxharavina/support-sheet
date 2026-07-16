import { Request, Response } from 'express';
import { handleCreateEntry, searchEntry } from '../services/entryService';
import type { AuthenticatedRequest } from '../middleware/requireAuth';

export const createEntryController = async (req: AuthenticatedRequest, res: Response) => {
   try {
      const userId = req.user?.userId;

      if (!userId) {
         return res.status(401).json({
            message: 'Authentication required.',
         });
      }

      const { keyword, text, aliases } = req.body;

      const entry = await handleCreateEntry(userId, keyword, text, aliases);

      return res.status(201).json({
         message: 'Entry created successfully.',
         entry,
      });
   } catch (error) {
      console.error('Create entry error:', error);

      if (error instanceof Error) {
         return res.status(400).json({
            message: error.message,
         });
      }

      return res.status(500).json({
         message: 'Server error.',
      });
   }
};

export const searchEntriesController = async (req: AuthenticatedRequest, res: Response) => {
   try {
      const userId = req.user?.userId;
      const query = req.query.query;

      if (!userId) {
         return res.status(401).json({
            message: 'Authentication required.',
         });
      }

      if (!query || typeof query !== 'string') {
         return res.status(400).json({
            message: 'Search query is required.',
         });
      }

      const result = await searchEntry(userId, query);

      return res.status(200).json(result);
   } catch (error) {
      console.error('Search entries error:', error);

      return res.status(500).json({
         message: 'Server error.',
      });
   }
};
