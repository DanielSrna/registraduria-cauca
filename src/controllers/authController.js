const User = require("../models/User");
const { generateToken } = require("../config/auth");
const logger = require("../config/logger");

exports.showLogin = (req, res) => {
  const error = req.query.error || null;
  const success = req.query.success || null;
  res.render("auth/login", { title: "Iniciar Sesión", error, success, user: null });
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.redirect("/auth/login?error=Email y contraseña requeridos");
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.redirect("/auth/login?error=Credenciales inválidas");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.redirect("/auth/login?error=Credenciales inválidas");
    }

    const token = generateToken(user);
    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 8 * 60 * 60 * 1000,
      sameSite: "lax",
    });

    logger.info(`Usuario ${user.email} inició sesión`);
    res.redirect("/dashboard");
  } catch (error) {
    logger.error(`Error en login: ${error.message}`);
    res.redirect("/auth/login?error=Error interno del servidor");
  }
};

exports.showRecover = (req, res) => {
  const success = req.query.success || null;
  const error = req.query.error || null;
  res.render("auth/recover", { title: "Recuperar Contraseña", success, error, user: null });
};

exports.recover = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.redirect("/auth/recover?error=Ingrese su correo electrónico");
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.redirect("/auth/recover?error=El correo no está registrado en el sistema");
    }

    logger.info(`Solicitud de recuperación para: ${email}`);
    res.redirect(
      `/auth/recover?success=Si el correo existe, recibirá instrucciones para restablecer su contraseña.`
    );
  } catch (error) {
    logger.error(`Error en recover: ${error.message}`);
    res.redirect("/auth/recover?error=Error interno del servidor");
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token");
  res.redirect("/auth/login?success=Sesión cerrada correctamente");
};
