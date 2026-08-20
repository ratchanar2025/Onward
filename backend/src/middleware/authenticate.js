const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
  try {
    /*
     * Expected format:
     *
     * Authorization: Bearer <token>
     */
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const [scheme, token] = authHeader.split(" ");

    /*
     * Make sure the Authorization header
     * follows the Bearer token format.
     */
    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization format.",
      });
    }

    /*
     * Verify the JWT using our server-side secret.
     */
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    /*
     * Store authenticated user information
     * on the request object.
     *
     * Controllers/services can access it through:
     *
     * req.user.userId
     * req.user.role
     */
    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    /*
     * Continue to the next middleware/controller.
     */
    next();
  } catch (error) {
    console.error("Authentication error:", error);

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Authentication token has expired.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};

module.exports = authenticate;