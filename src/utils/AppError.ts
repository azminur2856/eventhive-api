type TErrorDetail = {
  field: string;
  message: string;
};

class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: TErrorDetail[],
  ) {
    super(message);
  }
}

export default AppError;
