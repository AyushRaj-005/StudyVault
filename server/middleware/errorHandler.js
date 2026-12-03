function redactSensitiveText(message) {
  return String(message || "")
    .replace(/mongodb(?:\+srv)?:\/\/[^\s'"`]+/gi, "[REDACTED_URI]")
    .replace(/(password|token|secret|authorization)=?[^\s,;]+/gi, "$1=[REDACTED]");
}

function errorHandler(error, req, res, next) {
  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  const safeMessage = redactSensitiveText(error.message);

  console.error("Request error:", {
    name: error.name || "Error",
    code: error.code || "none",
    statusCode,
    message: safeMessage,
  });

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? "Internal server error." : safeMessage,
  });
}

module.exports = errorHandler;
