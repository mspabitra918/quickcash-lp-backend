import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";
import apiRoutes from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();
app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: (
      process.env.FRONTEND_ORIGIN ||
      "http://localhost:3000" ||
      "http://localhost:3001"
    )
      .split(",")
      .map((v) => v.trim()),
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
app.use(express.json({ limit: "30kb" }));
app.use(cookieParser());

// Mount Swagger UI before /api/v1 and the catch-all 404 handler
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/api/v1", apiRoutes);

app.use((_req, res) =>
  res.status(404).json({ success: false, message: "Route not found." }),
);
app.use(errorHandler);
export default app;
