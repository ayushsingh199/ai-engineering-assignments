/** An error whose status and message are safe to send to the client. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

/** The AI provider failed or returned nothing usable. The cause stays in server logs. */
export class UpstreamError extends HttpError {
  constructor(cause) {
    super(502, "AI service failed. Please try again.");
    this.name = "UpstreamError";
    this.cause = cause;
  }
}
