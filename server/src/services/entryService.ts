import pool from "../config/db";

type SearchResult = {
  id: number;
  keyword: string;
  text_content: string;
  created_at: Date;
  updated_at: Date;
  matched_alias?: string;
};

const cleanAliases = (aliases: string[]) => {
  return [...new Set(aliases.map((alias) => alias.trim()).filter((alias) => alias.length > 0))];
};

export const handleCreateEntry = async (keyword: string, text: string, aliases: string[]) => {
  const cleanedKeyword = keyword.trim();
  const cleanedText = text.trim();
  const cleanedAliases = cleanAliases(aliases);

  if (!cleanedKeyword) {
    throw new Error("Keyword is required");
  }

  if (!cleanedText) {
    throw new Error("Text is required");
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [entryResult] = await connection.query(
      `
      INSERT INTO entries (keyword, text_content)
      VALUES (?, ?)
      `,
      [cleanedKeyword, cleanedText]
    );

    const entryId = (entryResult as any).insertId;

    for (const alias of cleanedAliases) {
      await connection.query(
        `
        INSERT INTO entry_aliases (entry_id, alias)
        VALUES (?, ?)
        `,
        [entryId, alias]
      );
    }

    await connection.commit();

    return {
      id: entryId,
      keyword: cleanedKeyword,
      text: cleanedText,
      aliases: cleanedAliases,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const searchEntry = async (searchQuery: string) => {
  const query = searchQuery.trim();

  if (!query) {
    throw new Error("Search query is required");
  }

  // 1. Exact keyword match
  const [exactKeywordRows] = await pool.query(
    `
    SELECT
      id,
      keyword,
      text_content,
      created_at,
      updated_at
    FROM entries
    WHERE keyword = ?
    LIMIT 1
    `,
    [query]
  );

  const exactKeywordResults = exactKeywordRows as SearchResult[];

  if (exactKeywordResults.length > 0) {
    return {
      matchType: "exact_keyword",
      exact: true,
      result: exactKeywordResults[0],
    };
  }

  // 2. Exact alias match
  const [exactAliasRows] = await pool.query(
    `
    SELECT
      e.id,
      e.keyword,
      e.text_content,
      e.created_at,
      e.updated_at,
      a.alias AS matched_alias
    FROM entry_aliases a
    JOIN entries e ON a.entry_id = e.id
    WHERE a.alias = ?
    LIMIT 1
    `,
    [query]
  );

  const exactAliasResults = exactAliasRows as SearchResult[];

  if (exactAliasResults.length > 0) {
    return {
      matchType: "exact_alias",
      exact: true,
      result: exactAliasResults[0],
    };
  }

  // 3. Partial keyword match
  const [partialKeywordRows] = await pool.query(
    `
    SELECT
      id,
      keyword,
      text_content,
      created_at,
      updated_at
    FROM entries
    WHERE keyword LIKE ?
    `,
    [`%${query}%`]
  );

  const partialKeywordResults = partialKeywordRows as SearchResult[];

  if (partialKeywordResults.length > 0) {
    return {
      matchType: "partial_keyword",
      exact: false,
      results: partialKeywordResults,
    };
  }

  // 4. Partial alias match
  const [partialAliasRows] = await pool.query(
    `
    SELECT
      e.id,
      e.keyword,
      e.text_content,
      e.created_at,
      e.updated_at,
      a.alias AS matched_alias
    FROM entry_aliases a
    JOIN entries e ON a.entry_id = e.id
    WHERE a.alias LIKE ?
    `,
    [`%${query}%`]
  );

  const partialAliasResults = partialAliasRows as SearchResult[];

  if (partialAliasResults.length > 0) {
    return {
      matchType: "partial_alias",
      exact: false,
      results: partialAliasResults,
    };
  }

  return {
    matchType: "none",
    exact: false,
    results: [],
    message: "No entries found",
  };
};