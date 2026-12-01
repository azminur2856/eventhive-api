import { Router } from "express";
import { authController } from "./auth.controller";
import { authValidation } from "./auth.validation";
import validateRequest from "../../middleware/validateRequest";

const authRouter = Router();

authRouter.post(
  "/signup",
  validateRequest({ body: authValidation.signupSchema }),
  authController.signup,
);

export default authRouter;
