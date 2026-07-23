const Document = require("../models/Document");
const UserProgress = require("../models/UserProgress");
const logger = require("../config/logger");

exports.list = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (req.user.role !== "admin") {
      filter.roleAccess = { $in: [req.user.role, undefined, null] };
    }

    if (category) filter.category = category;
    if (search) filter.$text = { $search: search };

    const documents = await Document.find(filter)
      .populate("category", "name")
      .populate("createdBy", "name")
      .sort({ updatedAt: -1 });

    const Category = require("../models/Category");
    const categories = await Category.find().sort({ name: 1 });

    res.render("documents/list", {
      title: "Documentos",
      documents,
      categories,
      currentCategory: category || "",
      searchQuery: search || "",
      user: req.user,
    });
  } catch (error) {
    logger.error(`Error listando documentos: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.detail = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate("category", "name")
      .populate("createdBy", "name");

    if (!document) {
      return res.status(404).render("errors/404", {
        title: "No encontrado",
        user: req.user,
        message: "El documento solicitado no existe.",
      });
    }

    await UserProgress.findOneAndUpdate(
      { user: req.user._id },
      {
        $addToSet: { documentsViewed: document._id },
        $set: { lastAccess: new Date() },
      },
      { upsert: true }
    );

    res.render("documents/detail", {
      title: document.title,
      document,
      user: req.user,
    });
  } catch (error) {
    logger.error(`Error viendo documento: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.showCreate = async (req, res) => {
  const Category = require("../models/Category");
  const categories = await Category.find().sort({ name: 1 });
  res.render("documents/create", { title: "Subir Documento", categories, user: req.user, errors: null, formData: {} });
};

exports.create = async (req, res) => {
  try {
    const { title, content, summary, category, tags } = req.body;
    const document = await Document.create({
      title,
      content,
      summary,
      category,
      tags: tags ? tags.split(",").map((t) => t.trim().toLowerCase()) : [],
      createdBy: req.user._id,
    });
    logger.info(`Documento creado: ${document.title} por ${req.user.email}`);
    res.redirect(`/documents/${document._id}?success=Documento creado exitosamente`);
  } catch (error) {
    logger.error(`Error creando documento: ${error.message}`);
    const Category = require("../models/Category");
    const categories = await Category.find().sort({ name: 1 });
    res.status(400).render("documents/create", {
      title: "Subir Documento",
      categories,
      user: req.user,
      errors: [error.message],
      formData: req.body,
    });
  }
};

exports.showEdit = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).render("errors/404", {
        title: "No encontrado",
        user: req.user,
        message: "Documento no encontrado.",
      });
    }
    const Category = require("../models/Category");
    const categories = await Category.find().sort({ name: 1 });
    res.render("documents/edit", {
      title: "Editar Documento",
      document,
      categories,
      user: req.user,
      errors: null,
    });
  } catch (error) {
    logger.error(`Error mostrando edición: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { title, content, summary, category, tags } = req.body;
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      {
        title,
        content,
        summary,
        category,
        tags: tags ? tags.split(",").map((t) => t.trim().toLowerCase()) : [],
      },
      { new: true, runValidators: true }
    );
    logger.info(`Documento actualizado: ${document.title}`);
    res.redirect(`/documents/${document._id}?success=Documento actualizado`);
  } catch (error) {
    logger.error(`Error actualizando documento: ${error.message}`);
    res.redirect(`/documents/${req.params.id}/edit?error=${encodeURIComponent(error.message)}`);
  }
};

exports.delete = async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);
    logger.info(`Documento eliminado: ${document.title} por ${req.user.email}`);
    res.redirect("/documents?success=Documento eliminado");
  } catch (error) {
    logger.error(`Error eliminando documento: ${error.message}`);
    res.redirect("/documents?error=Error al eliminar");
  }
};
