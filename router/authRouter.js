const express = require("express");
const authRouter = express.Router();

const authController = require("../controllre/authController");

authRouter.get("/signup", authController.getSignup);
authRouter.post("/signup", authController.postSignup);
authRouter.get("/login", authController.getLogin);
authRouter.post("/login", authController.postLogin);

authRouter.post("/logout", authController.logout);

module.exports = authRouter;
