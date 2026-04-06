const { Router } = require("express");
const mainRouter = Router();
const mainController = require("../controllers/mainController");
const passport = require("passport");

mainRouter.get("/", mainController.renderIndex);
mainRouter.get("/sign-up", mainController.renderSignUp);
mainRouter.post(
  "/sign-up",
  mainController.validateSignUp,
  mainController.signUpUser,
);
mainRouter.get("/join-private", mainController.renderJoinPrivate);
mainRouter.post("/join-private", mainController.upgradeMembership);
mainRouter.get("/log-in", mainController.renderLogIn);
mainRouter.post(
  "/log-in",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/log-in",
    failureMessage: true,
  }),
);
mainRouter.get("/log-out", mainController.logOut);
mainRouter.get("/add-message", mainController.renderAddMessage);
mainRouter.post("/add-message", mainController.postMessage);
mainRouter.get("/join-admin", mainController.renderJoinAdmin);
mainRouter.post("/join-admin", mainController.getAdmin);
mainRouter.post("/:messageId/delete", mainController.deleteMessageById);

module.exports = mainRouter;
