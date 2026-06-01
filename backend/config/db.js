const mongoose = require("mongoose");

const buildMongoUri = () => {
  const rawUri = process.env.MONGODB_URI?.trim();
  const username =
    process.env.MONGO_INITDB_ROOT_USERNAME || process.env.MONGODB_USER;
  const password =
    process.env.MONGO_INITDB_ROOT_PASSWORD || process.env.MONGODB_PASSWORD;
  const authSource =
    process.env.MONGO_AUTH_SOURCE || process.env.MONGODB_AUTH_SOURCE || "admin";

  if (rawUri) {
    const hasAuth = /^mongodb(?:\+srv)?:\/\/[^@]+@/.test(rawUri);
    if (hasAuth) {
      return rawUri;
    }

    if (username && password) {
      const prefixMatch = rawUri.match(/^(mongodb(?:\+srv)?:\/\/)/);
      const prefix = prefixMatch ? prefixMatch[1] : "mongodb://";
      let uriBody = rawUri.replace(/^(mongodb(?:\+srv)?:\/\/)/, "");
      if (!uriBody.includes("?")) {
        uriBody += `?authSource=${authSource}`;
      } else if (!/([?&])authSource=/.test(uriBody)) {
        uriBody += `&authSource=${authSource}`;
      }
      return `${prefix}${encodeURIComponent(username)}:${encodeURIComponent(
        password,
      )}@${uriBody}`;
    }

    return rawUri;
  }

  const host =
    process.env.MONGODB_HOST || process.env.MONGO_HOST || "localhost";
  const port = process.env.MONGODB_PORT || process.env.MONGO_PORT || "27017";
  const dbName =
    process.env.MONGODB_DB ||
    process.env.MONGO_INITDB_DATABASE ||
    "remote-work-hub";

  if (username && password) {
    return `mongodb://${encodeURIComponent(username)}:${encodeURIComponent(
      password,
    )}@${host}:${port}/${dbName}?authSource=${authSource}`;
  }

  return `mongodb://${host}:${port}/${dbName}`;
};

const connectDB = async () => {
  const mongoUri = buildMongoUri();

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not set");
  }

  const maxAttempts = 10;
  let attempt = 0;

  while (attempt < maxAttempts) {
    try {
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (error) {
      attempt += 1;
      console.error(
        `MongoDB connection error (attempt ${attempt}/${maxAttempts}): ${error.message}`,
      );
      if (attempt >= maxAttempts) {
        console.error(`Server startup failed: ${error.message}`);
        throw error;
      }
      await new Promise((res) => setTimeout(res, 2000));
    }
  }
};

module.exports = connectDB;
