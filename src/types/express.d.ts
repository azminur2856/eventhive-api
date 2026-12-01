import type { TAuthUser } from "./index";

declare global {
  namespace Express {
    interface Request {
      user?: TAuthUser;
    }
  }
}
