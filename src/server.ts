import "dotenv/config";
import app from "./app";
import { sequelize } from "./config/database";
import { getJwtSecret } from "./middleware/adminAuth";
import "./models/Lead";

const port = Number(process.env.PORT || 5000);

async function start() {
  try {
    getJwtSecret();
    await sequelize.authenticate();
    console.log("PostgreSQL connected");
    app.listen(port, () => {
      console.log(`QuickCash LP API running at http://localhost:${port}`);
      console.log(
        `Swagger docs available at http://localhost:${port}/api-docs`,
      );
    });
  } catch (error) {
    console.error(
      "Unable to start server:",
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  }
}

void start();
