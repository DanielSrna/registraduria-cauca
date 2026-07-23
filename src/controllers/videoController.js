const Video = require("../models/Video");
const UserProgress = require("../models/UserProgress");
const Category = require("../models/Category");
const logger = require("../config/logger");

exports.list = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category) filter.category = category;

    const videos = await Video.find(filter).populate("category", "name").sort({ updatedAt: -1 });
    const categories = await Category.find().sort({ name: 1 });

    res.render("videos/list", {
      title: "Videos Explicativos",
      videos,
      categories,
      currentCategory: category || "",
      user: req.user,
    });
  } catch (error) {
    logger.error(`Error listando videos: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};

exports.watch = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id).populate("category", "name");
    if (!video) {
      return res.status(404).render("errors/404", {
        title: "No encontrado",
        user: req.user,
        message: "Video no encontrado.",
      });
    }

    await UserProgress.findOneAndUpdate(
      { user: req.user._id },
      {
        $addToSet: { videosWatched: video._id },
        $set: { lastAccess: new Date() },
      },
      { upsert: true }
    );

    const allVideos = await Video.find({ category: video.category._id })
      .sort({ createdAt: 1 });

    const currentIndex = allVideos.findIndex((v) => v._id.equals(video._id));
    const prevVideo = currentIndex > 0 ? allVideos[currentIndex - 1] : null;
    const nextVideo = currentIndex < allVideos.length - 1 ? allVideos[currentIndex + 1] : null;

    res.render("videos/watch", {
      title: video.title,
      video,
      prevVideo,
      nextVideo,
      user: req.user,
    });
  } catch (error) {
    logger.error(`Error viendo video: ${error.message}`);
    res.status(500).render("errors/500", { title: "Error", user: req.user, message: error.message });
  }
};
