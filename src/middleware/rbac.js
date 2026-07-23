function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).render("errors/403", {
        user: req.user,
        title: "Acceso denegado",
        message: "No tiene permisos para acceder a esta sección.",
      });
    }
    next();
  };
}

module.exports = { authorize };
