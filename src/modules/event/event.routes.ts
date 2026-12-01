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

eventRouter.patch(
  "/:id",
  authMiddleware.verifyToken,
  validateRequest({
    params: idParamSchema,
    body: eventValidation.updateEventSchema,
  }),
  eventController.updateEvent,
);

eventRouter.delete(
  "/:id",
  authMiddleware.verifyToken,
  validateRequest({ params: idParamSchema }),
  eventController.deleteEvent,
);

export default eventRouter;
