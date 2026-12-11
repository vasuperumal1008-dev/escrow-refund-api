class AppError extends Error {
    constructor(statusCode, code, message) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;

        Error.captureStackTrace
    }
}

module.exports = AppError;