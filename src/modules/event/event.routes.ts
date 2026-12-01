import { Router } from "express";
import { eventController } from "./event.controller";
import { eventValidation } from "./event.validation";
import { authMiddleware } from "../../middleware/auth.middleware";
import validateRequest from "../../middleware/validateRequest";
import { idParamSchema } from "../../utils/common.validation";

const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  validateRequest({ body: eventValidation.createEventSchema }),
  eventController.createEvent,
);

eventRouter.get(
  "/",
  validateRequest({ query: eventValidation.searchQuerySchema }),
  eventController.getAllEvents,
);

eventRouter.get(
  "/:id",
  validateRequest({ params: idParamSchema }),
  eventController.getEventById,
);

export default eventRouter;
