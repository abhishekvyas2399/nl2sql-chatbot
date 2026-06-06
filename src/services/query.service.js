import { queryToSql } from '../utils/gemini.js';
import { runSelectQuery } from '../utils/db.js';

/**
 * @param {string} naturalLanguageQuery
 * @returns {Promise<{ rows: object[], sql: string }>}
 */
export async function executeNaturalLanguageQuery(naturalLanguageQuery) {
  const sql = await queryToSql(naturalLanguageQuery);
  const trimmed = sql.trim().toUpperCase();
  if (!trimmed.startsWith('SELECT')) {
    const err = new Error('Only SELECT queries are allowed');
    err.generatedSql = sql;
    throw err;
  }
  const rows = await runSelectQuery(sql);
  return { rows, sql };
}
