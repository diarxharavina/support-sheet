import pool from '../config/db';

export const createEntry = async (keyword: string, text: string): Promise<number> => {
   const [result] = await pool.query(`INSERT INTO entries (keyword, text_content) VALUES (?, ?)`, [
      keyword,
      text,
   ]);

   return (result as any).insertId;
};

export const createAliases = async (entryId: number, aliases: string[]): Promise<void> => {
   for (const alias of aliases) {
      await pool.query(`INSERT INTO entry_aliases (entry_id, alias) VALUES (?, ?)`, [
         entryId,
         alias,
      ]);
   }
};
