const jwt = require("jsonwebtoken");

/**
 * Verifies the Bearer token and attaches { id, role } to req.user.
 * Use requireRole("student") or requireRole("faculty") to lock a route
 * to one account type; call with no argument to just require login.
 */
function requireRole(role) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Login required." });

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (role && payload.role !== role) {
        return res.status(403).json({ message: "Not authorized for this action." });
      }
      req.user = payload; // { id, role }
      next();
    } catch (err) {
      return res.status(401).json({ message: "Session expired — please log in again." });
    }
  };
}

module.exports = { requireRole };
