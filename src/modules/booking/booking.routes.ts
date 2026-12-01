import { Router } from "express";
import { bookingController } from "./booking.controller";
import { bookingValidation } from "./booking.validation";
import { authMiddleware } from "../../middleware/auth.middleware";
import validateRequest from "../../middleware/validateRequest";

const bookingRouter = Router();

bookingRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("attendee", "organizer"),
  validateRequest({ body: bookingValidation.createBookingSchema }),
  bookingController.createBooking,
);

export default bookingRouter;
