import "dotenv/config";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { getJwtSecret } from "./utils/jwt.js";

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/rehabmate";

async function startServer() {
  try {
    getJwtSecret();
    await connectDatabase(MONGODB_URI);
    console.log("Connected to MongoDB:", MONGODB_URI);

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`REHABMATE backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start REHABMATE backend:", err.message);
    process.exit(1);
  }
}

startServer();
