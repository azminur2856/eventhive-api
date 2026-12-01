import type { TRole } from "../../types";

export interface IUser {
  name: string;
  email: string;
  password: string;
  role?: TRole;
}

export interface ILoginUser {
  email: string;
  password: string;
}
