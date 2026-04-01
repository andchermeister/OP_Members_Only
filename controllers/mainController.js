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
  res.render("index");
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

module.exports = {
  renderIndex,
  renderSignUp,
  signUpUser,
  validateSignUp,
};
