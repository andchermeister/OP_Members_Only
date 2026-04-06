const pool = require("./pool");

async function getMessages() {
  const { rows } = await pool.query(`
        SELECT * FROM posts;
        `);
  return rows;
}

async function getAuthor() {
  const { rows } = await pool.query(`
      SELECT users.first_name, users.last_name
      FROM users
      JOIN posts
      ON users.id = posts.author_id;
    `);
  return rows[0];
}

async function deleteMessageById(messageId) {
  await pool.query("DELETE FROM posts WHERE id = $1", [messageId]);
}

module.exports = { getMessages, getAuthor, deleteMessageById };
