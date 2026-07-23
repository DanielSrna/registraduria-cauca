const Simulation = require("../models/Simulation");
const UserProgress = require("../models/UserProgress");
const Category = require("../models/Category");
const logger = require("../config/logger");

exports.list = async (req, res) => {
  try {
    const simulations = await Simulation.find()
      .populate("category", "name")
      .sort({ createdAt: -1 });

    const progress = await UserProgress.findOne({ user: req.user._id });
    const completedIds = progress
      ? progress.simulationsCompleted.map((s) => s.toString())
      : [];

    res.render("simulations/list", {
      title: "Módulo de Práctica",
      simulations,
      completedIds,
      user: req.user,
    });
  } catch (error) {
    logger.error(`Error listando simulaciones: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.start = async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id).populate("category", "name");
    if (!simulation) {
      return res.status(404).render("errors/404", {
        title: "No encontrado",
        user: req.user,
        message: "Simulación no encontrada.",
      });
    }

    const step = parseInt(req.query.step) || 0;
    const currentStep = Math.min(step, simulation.steps.length - 1);

    res.render("simulations/practice", {
      title: simulation.title,
      simulation,
      currentStep,
      user: req.user,
      feedback: null,
      userAnswer: null,
    });
  } catch (error) {
    logger.error(`Error iniciando simulación: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.submitStep = async (req, res) => {
  try {
    const simulation = await Simulation.findById(req.params.id).populate("category", "name");
    if (!simulation) {
      return res.status(404).render("errors/404", {
        title: "No encontrado",
        user: req.user,
        message: "Simulación no encontrada.",
      });
    }

    const stepIndex = parseInt(req.body.stepIndex);
    const userAnswer = (req.body.answer || "").trim();
    const step = simulation.steps[stepIndex];

    if (!step) {
      return res.redirect(`/simulations/${simulation._id}?step=0`);
    }

    let isCorrect = false;
    if (step.fieldType === "none" || !step.correctAnswer) {
      isCorrect = true;
    } else {
      isCorrect = userAnswer.toLowerCase() === step.correctAnswer.trim().toLowerCase();
    }

    if (!isCorrect) {
      return res.render("simulations/practice", {
        title: simulation.title,
        simulation,
        currentStep: stepIndex,
        user: req.user,
        feedback: {
          correct: false,
          message: `Respuesta incorrecta. La respuesta esperada era: "${step.correctAnswer}". Intente de nuevo.`,
        },
        userAnswer,
      });
    }

    if (stepIndex + 1 >= simulation.steps.length) {
      await UserProgress.findOneAndUpdate(
        { user: req.user._id },
        {
          $addToSet: { simulationsCompleted: simulation._id },
          $set: { lastAccess: new Date() },
        },
        { upsert: true }
      );

      logger.info(`Simulación completada: ${simulation.title} por ${req.user.email}`);
      return res.redirect(`/simulations?success=¡Simulación "${simulation.title}" completada!`);
    }

    res.redirect(`/simulations/${simulation._id}?step=${stepIndex + 1}`);
  } catch (error) {
    logger.error(`Error en paso de simulación: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};
