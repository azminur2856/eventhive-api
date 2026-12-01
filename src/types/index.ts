export type TRole = "attendee" | "organizer";

export type TAuthUser = {
  id: number;
  role: TRole;
};

export type TErrorDetail = {
  field: string;
  message: string;
};
