const UserProgress = require("../models/UserProgress");
const Document = require("../models/Document");
const Video = require("../models/Video");
const Simulation = require("../models/Simulation");

exports.showDashboard = async (req, res) => {
  try {
    const progress = await UserProgress.findOne({ user: req.user._id }).populate(
      "simulationsCompleted documentsViewed videosWatched"
    );

    const totalDocs = await Document.countDocuments();
    const totalVideos = await Video.countDocuments();
    const totalSims = await Simulation.countDocuments();

    const docsViewed = progress ? progress.documentsViewed.length : 0;
    const videosWatched = progress ? progress.videosWatched.length : 0;
    const simsCompleted = progress ? progress.simulationsCompleted.length : 0;

    const recentSearches = progress
      ? progress.searchHistory.slice(-5).reverse()
      : [];

    res.render("dashboard", {
      title: "Panel de Control",
      progress: {
        docsViewed,
        videosWatched,
        simsCompleted,
        totalDocs,
        totalVideos,
        totalSims,
        docsPercent: totalDocs ? Math.round((docsViewed / totalDocs) * 100) : 0,
        videosPercent: totalVideos ? Math.round((videosWatched / totalVideos) * 100) : 0,
        simsPercent: totalSims ? Math.round((simsCompleted / totalSims) * 100) : 0,
      },
      recentSearches,
      user: req.user,
    });
  } catch (error) {
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.showProgress = async (req, res) => {
  try {
    const progress = await UserProgress.findOne({ user: req.user._id })
      .populate("documentsViewed", "title category")
      .populate("videosWatched", "title category")
      .populate("simulationsCompleted", "title category");

    const searchHistory = progress ? progress.searchHistory.sort((a, b) => b.timestamp - a.timestamp) : [];
    const lastAccess = progress ? progress.lastAccess : null;

    res.render("progress", {
      title: "Mi Progreso",
      progress,
      searchHistory,
      lastAccess,
      user: req.user,
    });
  } catch (error) {
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.search = async (req, res) => {
  try {
    const { q } = req.query;
    let results = [];

    if (q && q.trim()) {
      results = await Document.find(
        { $text: { $search: q } },
        { score: { $meta: "textScore" } }
      )
        .populate("category", "name")
        .sort({ score: { $meta: "textScore" } })
        .limit(20);

      await UserProgress.findOneAndUpdate(
        { user: req.user._id },
        {
          $push: {
            searchHistory: {
              query: q.trim(),
              timestamp: new Date(),
            },
          },
          $set: { lastAccess: new Date() },
        },
        { upsert: true }
      );
    }

    res.render("search", {
      title: "Buscador",
      query: q || "",
      results,
      user: req.user,
    });
  } catch (error) {
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};
