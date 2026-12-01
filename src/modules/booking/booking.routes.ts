import { Router } from "express";
import { bookingController } from "./booking.controller";
import { bookingValidation } from "./booking.validation";
import { authMiddleware } from "../../middleware/auth.middleware";
import validateRequest from "../../middleware/validateRequest";
import { idParamSchema } from "../../utils/common.validation";

const bookingRouter = Router();

bookingRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("attendee", "organizer"),
  validateRequest({ body: bookingValidation.createBookingSchema }),
  bookingController.createBooking,
);

bookingRouter.get("/", authMiddleware.verifyToken, bookingController.getMyBookings);

bookingRouter.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  validateRequest({ params: idParamSchema }),
  bookingController.cancelBooking,
);

export default bookingRouter;
