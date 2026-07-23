const mongoose = require("mongoose");
const logger = require("./logger");

async function connectDB() {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    logger.info(`MongoDB conectado: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    logger.error(`Error conectando a MongoDB: ${error.message}`);
    process.exit(1);
  }
}

module.exports = connectDB;
