const pool = require("../models/pool");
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
  res.render("index", { user: req.user });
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

async function renderJoinPrivate(req, res) {
  res.render("join-private-club");
}

async function upgradeMembership(req, res) {
  const user = req.user;
  const { password } = req.body;
  console.log(`Username: ${user.username}`);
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

module.exports = {
  validateSignUp,
  renderIndex,
  renderSignUp,
  signUpUser,
  renderLogIn,
  logOut,
  renderJoinPrivate,
  upgradeMembership,
};
