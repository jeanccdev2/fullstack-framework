export class ApiResponse<T = any> {
  status: number;
  message: string;
  response: T;

  constructor(status: number, message: string, response: T) {
    this.status = status;
    this.message = message;
    this.response = response;
  }

  static success<T>(message: string, response: T) {
    return new ApiResponse(200, message, response);
  }

  static created<T>(message: string, response: T) {
    return new ApiResponse(201, message, response);
  }

  static badRequest<T>(message: string, response: T) {
    return new ApiResponse(400, message, response);
  }

  static unauthorized<T>(message: string, response: T) {
    return new ApiResponse(401, message, response);
  }

  static forbidden<T>(message: string, response: T) {
    return new ApiResponse(403, message, response);
  }

  static notFound<T>(message: string, response: T) {
    return new ApiResponse(404, message, response);
  }

  static conflict<T>(message: string, response: T) {
    return new ApiResponse(409, message, response);
  }

  static unprocessableEntity<T>(message: string, response: T) {
    return new ApiResponse(422, message, response);
  }

  static tooManyRequests<T>(message: string, response: T) {
    return new ApiResponse(429, message, response);
  }

  static internalServerError<T>(message: string, response: T) {
    return new ApiResponse(500, message, response);
  }

  static error<T>(status: number, message: string, response: T) {
    return new ApiResponse(status, message, response);
  }
}
