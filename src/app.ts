import express, { type Application, type Request, type Response } from "express";
import cors from "cors";
import globalErrorHandler from "./middleware/error.middleware";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route not found - ${req.originalUrl}`,
  });
});

app.use(globalErrorHandler);

export default app;
