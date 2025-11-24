 
import { pool } from "./db.js";

export async function createLink({ code, targetUrl }) {
  const query = `
    INSERT INTO links (code, target_url)
    VALUES ($1, $2)
    RETURNING *;
  `;
  const values = [code, targetUrl];
  const { rows } = await pool.query(query, values);
  return rows[0];
}

export async function findByCode(code) {
  const query = `SELECT * FROM links WHERE code = $1;`;
  const { rows } = await pool.query(query, [code]);
  return rows[0] || null;
}

export async function listLinks() {
  const query = `
    SELECT * FROM links
    ORDER BY created_at DESC;
  `;
  const { rows } = await pool.query(query);
  return rows;
}

export async function deleteByCode(code) {
  const query = `DELETE FROM links WHERE code = $1 RETURNING *;`;
  const { rows } = await pool.query(query, [code]);
  return rows[0] || null;
}

export async function incrementClick(code) {
  const query = `
    UPDATE links
    SET click_count = click_count + 1,
        last_clicked_at = NOW(),
        updated_at = NOW()
    WHERE code = $1
    RETURNING *;
  `;
  const { rows } = await pool.query(query, [code]);
  return rows[0] || null;
}
