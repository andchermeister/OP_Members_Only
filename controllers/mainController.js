const pool = require("../models/pool");
const db = require("../models/queries");
const bcrypt = require("bcryptjs");
const { body, validationResult } = require("express-validator");

const validateSignUp = [
  body("firstname").trim().notEmpty().withMessage("First name is required."),
  body("lastname").trim().notEmpty().withMessage("Last name is required."),
  body("username").trim().notEmpty().withMessage("Username is required."),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password bust be at least 6 characters"),
];

async function renderIndex(req, res) {
  const messages = await db.getMessages();
  const author = await db.getAuthor();
  res.render("index", { user: req.user, messages, author });
}

async function renderSignUp(req, res) {
  res.render("sign-up-form", { errors: [] });
}

async function signUpUser(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render("sign-up-form", { errors: errors.array() });
  }
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    await pool.query(
      `
        INSERT INTO users (first_name, last_name, username, password_hash)
        VALUES ($1, $2, $3, $4)`,
      [
        req.body.firstname,
        req.body.lastname,
        req.body.username,
        hashedPassword,
      ],
    );
    res.redirect("/");
  } catch (error) {
    return next(err);
  }
}

async function renderLogIn(req, res) {
  const message = req.session.messages ? req.session.messages[0] : null;
  req.session.messages = [];
  res.render("log-in-form", { message });
}

async function logOut(req, res) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
}

async function renderAddMessage(req, res) {
  res.render("add-message-form");
}

async function postMessage(req, res) {
  const { mtitle, mtext } = req.body;
  const user = req.user;
  const { rows } = await pool.query("SELECT * FROM users WHERE username = $1", [
    user.username,
  ]);
  const userId = rows[0].id;
  await pool.query(
    `
    INSERT INTO posts (title, text, author_id)
    VALUES ($1, $2, $3)
    `,
    [mtitle, mtext, userId],
  );
  res.redirect("/");
}

async function renderJoinPrivate(req, res) {
  res.render("join-private-club");
}

async function upgradeMembership(req, res) {
  const user = req.user;
  const { password } = req.body;
  if (password !== process.env.CLUB_PASSWORD)
    return res
      .status(403)
      .render("error", { message: "Incorrect password", status: 403 });
  await pool.query(
    `
        UPDATE users
        SET membership = 'private'
        WHERE username = $1
    `,
    [user.username],
  );
  res.redirect("/");
}

async function renderJoinAdmin(req, res) {
  res.render("join-admin");
}

async function getAdmin(req, res) {
  const user = req.user;
  const { password } = req.body;
  if (password !== process.env.ADMIN_PASSWORD)
    return res
      .status(403)
      .render("error", { message: "Incorrect password", status: 403 });
  await pool.query(
    `
        UPDATE users
        SET role = 'admin'
        WHERE username = $1
    `,
    [user.username],
  );
  res.redirect("/");
}

async function deleteMessageById(req, res) {
  const { messageId } = req.params;
  await db.deleteMessageById(messageId);
  res.redirect("/");
}

module.exports = {
  validateSignUp,
  renderIndex,
  renderSignUp,
  signUpUser,
  renderLogIn,
  logOut,
  renderJoinPrivate,
  upgradeMembership,
  renderJoinAdmin,
  getAdmin,
  renderAddMessage,
  postMessage,
  deleteMessageById,
};
