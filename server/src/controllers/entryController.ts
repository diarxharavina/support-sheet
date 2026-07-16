import { Request, Response } from 'express';
import { handleCreateEntry, searchEntry } from '../services/entryService';

export const createEntryController = async (req: Request, res: Response): Promise<void> => {
   try {
      const { keyword, text, aliases } = req.body;

      if (!keyword?.trim() || !text?.trim()) {
         res.status(400).json({
            message: 'keyword and text are required',
         });
         return;
      }

      let aliasList: string[] = [];

      if (Array.isArray(aliases)) {
         aliasList = aliases;
      } else if (typeof aliases === 'string') {
         aliasList = aliases.split(',');
      }

      const cleanedAliases = [...new Set(aliasList.map((a) => a.trim()).filter(Boolean))];

      const entryId = await handleCreateEntry(keyword.trim(), text.trim(), cleanedAliases);
      res.status(201).json({
         message: 'Entry created successfully',
         entryId,
      });
   } catch (error) {
      console.error('Create entry error:', error);

      res.status(500).json({
         message: 'Server error',
      });
   }
};

export async function searchEntryController(req: Request, res: Response) {
  try {
    const query = req.query.query;

    if (!query || typeof query !== "string") {
      return res.status(400).json({
        message: "Search query is required.",
      });
    }

    const result = await searchEntry(query);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Search entries error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
}
