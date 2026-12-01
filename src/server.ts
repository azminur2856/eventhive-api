import app from "./app";
import config from "./config/env";
import { pool } from "./config/db";
import { initDatabase } from "./config/initDb";

const startServer = async () => {
  try {
    const time = await pool.query("SELECT NOW()");
    console.log("Database connected at:", time.rows[0].now);

    await initDatabase();

    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;
