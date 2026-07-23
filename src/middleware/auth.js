const { verifyToken } = require("../config/auth");
const User = require("../models/User");

async function authenticate(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.redirect("/auth/login?error=Debe iniciar sesión");
  }
  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.active) {
      res.clearCookie("token");
      return res.redirect("/auth/login?error=Usuario no encontrado");
    }
    req.user = user;
    res.locals.user = user;
    next();
  } catch (err) {
    res.clearCookie("token");
    return res.redirect("/auth/login?error=Sesión expirada");
  }
}

function guestOnly(req, res, next) {
  const token = req.cookies?.token;
  if (token) {
    try {
      verifyToken(token);
      return res.redirect("/dashboard");
    } catch {
      res.clearCookie("token");
    }
  }
  next();
}

module.exports = { authenticate, guestOnly };
