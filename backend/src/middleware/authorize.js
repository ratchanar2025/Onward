const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    /*
     * authenticate.js should run before authorize.js.
     *
     * Therefore req.user should already exist.
     */
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    /*
     * Check whether the user's role is allowed
     * to access this route.
     */
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
    }

    /*
     * User has the required role.
     */
    next();
  };
};

module.exports = authorize;