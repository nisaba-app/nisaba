export const ERROR_CODES = {
  BAD_REQUEST: {
    status: 400,
    message: "Invalid request data",
  },
  VALIDATION_ERROR: {
    status: 400,
    message: "Request validation failed",
  },
  INVALID_JSON: {
    status: 400,
    message: "Request body contains invalid JSON",
  },
  INVALID_BODY: {
    status: 400,
    message: "Request body contains invalid fields",
  },
  INVALID_QUERY_PARAMS: {
    status: 400,
    message: "Invalid search query",
  },
  INVALID_PARAMS: {
    status: 400,
    message: "Invalid route parameters",
  },
  MISSING_FILE: {
    status: 400,
    message: "Empty or missing file",
  },
  AUTHENTICATION_REQUIRED: {
    status: 401,
    message: "Authentication credentials are required",
  },
  FORBIDDEN: {
    status: 403,
    message: "You do not have permissions to perform this action",
  },
  NOT_FOUND: {
    status: 404,
    message: "The requested resource was not found",
  },
  BOOK_NOT_FOUND: {
    status: 404,
    message: "The requested book was not found",
  },
  AGENT_NOT_FOUND: {
    status: 404,
    message: "The requested agent was not found",
  },
  USER_NOT_FOUND: {
    status: 404,
    message: "The requested user was not found",
  },
  CONVERSATION_NOT_FOUND: {
    status: 404,
    message: "The requested conversation was not found",
  },
  DISCUSSION_NOT_FOUND: {
    status: 404,
    message: "The requested discussion was not found",
  },
  CONFLICT: {
    status: 409,
    message:
      "The request couldn't be completed because of a conflict with the current state of the resource",
  },
  UNPROCESSABLE: {
    status: 422,
    message: "Unprocessable content",
  },
  INTERNAL_ERROR: {
    status: 500,
    message: "An unexpected error ocurred",
  },
  BOOK_CREATION_ERROR: {
    status: 500,
    message: "Failed to create book",
  },
  AGENT_CREATION_ERROR: {
    status: 500,
    message: "Failed to create agent",
  },
  DISCUSSION_CREATION_ERROR: {
    status: 500,
    message: "Failed to create discussion",
  },
  MESSAGE_CREATION_ERROR: {
    status: 500,
    message: "Failed to create message",
  },
  COMMENT_CREATION_ERROR: {
    status: 500,
    message: "Failed to create comment",
  },
  COMMENT_NOT_FOUND: {
    status: 404,
    message: "The requested comment was not found",
  },
  COMMENT_UPDATE_ERROR: {
    status: 500,
    message: "Failed to update comment",
  },
  SERVICE_UNAVAILABLE: {
    status: 503,
    message: "The service is temporarily unavailable",
  },
  UNEXPECTED_ERROR: {
    status: 0,
    message: "Unexpected error",
  },
};
