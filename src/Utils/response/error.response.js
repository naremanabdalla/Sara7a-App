export const ErrorResponse = ({
  message = "Error",
  status = 400,
  extra = undefined,
}) => {
  const error = new Error(
    typeof message === "string" ? message : message.message,
  );
  error.status = status;
  error.extra = extra;
  throw error;
};

export const BadRequestException = (
  message = "BadRequestException",
  extra = undefined,
) => {
  return ErrorResponse({
    message,
    status: 400,
    extra,
  });
};

export const NotFoundException = (
  message = "NotFoundException",
  extra = undefined,
) => {
  return ErrorResponse({
    message,
    status: 404,
    extra,
  });
};
export const UnauthorizedException = (
  message = "UnauthorizedException",
  extra = undefined,
) => {
  return ErrorResponse({
    message,
    status: 401,
    extra,
  });
};
export const ForbiddenException = (
  message = "ForbiddenException",
  extra = undefined,
) => {
  return ErrorResponse({
    message,
    status: 403,
    extra,
  });
};
export const TooManyRequestsException = (
  message = "TooManyRequestsException",
  extra = undefined,
) => {
  return ErrorResponse({
    message,
    status: 429,
    extra,
  });
};

export const globalErrorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  const extra = err.extra || undefined;
  const stack = err.stack || undefined;
  res.status(status).json({
    message,
    stack,
    status,
    extra,
  });
};

export const ConflictException = (
  message = "ConflictException",
  extra = undefined,
) => {
  return ErrorResponse({
    message,
    status: 409,
    extra,
  });
};
