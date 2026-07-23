const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("./config/logger");
const routes = require("./routes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

app.use((req, res, next) => {
  const originalRender = res.render.bind(res);
  res.render = function (view, options = {}) {
    if (view.startsWith("layouts/") || view.startsWith("errors/") || view.startsWith("auth/")) {
      return originalRender(view, options);
    }
    options.page = view;
    return originalRender("layouts/main", options);
  };
  next();
});

app.use("/", routes);

app.use((req, res) => {
  res.status(404).render("errors/404", {
    title: "Página no encontrada",
    user: null,
    message: "La página que busca no existe.",
  });
});

app.use((err, req, res, _next) => {
  logger.error(`Error no manejado: ${err.message}`);
  res.status(500).render("errors/500", {
    title: "Error interno",
    user: req.user || null,
    message: "Ha ocurrido un error inesperado.",
  });
});

module.exports = app;
