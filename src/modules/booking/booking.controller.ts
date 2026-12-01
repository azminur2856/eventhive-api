import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";

const createBooking = async (req: Request, res: Response) => {
  const result = await bookingService.createBooking(req.body, req.user!.id);

  sendResponse(res, {
    statusCode: 201,
    message: "Tickets booked successfully",
    data: result,
  });
};

const getMyBookings = async (req: Request, res: Response) => {
  const result = await bookingService.getMyBookings(req.user!.id);

  sendResponse(res, {
    statusCode: 200,
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  const result = await bookingService.cancelBooking(
    Number(req.params.id),
    req.user!.id,
  );

  sendResponse(res, {
    statusCode: 200,
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingController = { createBooking, getMyBookings, cancelBooking };
