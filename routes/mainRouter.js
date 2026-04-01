const { Router } = require("express");
const mainRouter = Router();
const mainController = require("../controllers/mainController");

mainRouter.get("/", mainController.renderIndex);
mainRouter.get("/sign-up", mainController.renderSignUp);
mainRouter.post(
  "/sign-up",
  mainController.validateSignUp,
  mainController.signUpUser,
);

module.exports = mainRouter;
