const path = require("node:path");
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const PORT = process.env.PORT || 3000;
require("dotenv").config();
const bcrypt = require("bcryptjs");

const mainRouter = require("./routes/mainRouter");

const app = express();
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(session({ secret: "cats", resave: false, saveUninitialized: false }));
app.use(passport.session());
app.use(express.urlencoded({ extended: false }));

app.use("/", mainRouter);

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`app listening on port http://localhost:${PORT}`);
});
