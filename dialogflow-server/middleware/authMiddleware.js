// ./middleware/authMiddleware.js
const jwt = require("jsonwebtoken");

const authMiddleware = (roles = []) => {
  return (req, res, next) => {
    const token =
      req.headers["authorization"] &&
      req.headers["authorization"].split(" ")[1];

    if (!token) {
      return res
        .status(403)
        .json({ success: false, message: "Access denied: No token provided" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;

      if (roles.length && !roles.includes(req.user.role)) {
        return res
          .status(403)
          .json({
            success: false,
            message: "Access denied: You do not have permission",
          });
      }

      next();
    } catch (error) {
      res
        .status(401)
        .json({ success: false, message: "Access denied: Invalid token" });
    }
  };
};

module.exports = authMiddleware;
