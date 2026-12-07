import path from "path";
import swaggerJsdoc from "swagger-jsdoc";

const port = Number(process.env.PORT || 5000);

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "QuickCash LP API",
      version: "1.0.0",
      description: "API documentation for QuickCash LP",
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: "Local server",
      },
    ],
    components: {
      securitySchemes: {
        AdminBearer: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
        AdminSessionCookie: {
          type: "apiKey",
          in: "cookie",
          name: "admin_token",
        },
        AdminRefreshCookie: {
          type: "apiKey",
          in: "cookie",
          name: "admin_refresh_token",
        },
      },
      schemas: {
        AdminCredentials: {
          type: "object",
          additionalProperties: false,
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", maxLength: 254 },
            password: { type: "string", minLength: 12, maxLength: 128 },
          },
        },
        RefreshTokenRequest: {
          type: "object",
          additionalProperties: false,
          required: ["refresh_token"],
          properties: {
            refresh_token: { type: "string" },
          },
        },
        AdminTokenPair: {
          type: "object",
          required: [
            "success",
            "admin",
            "access_token",
            "refresh_token",
            "token_type",
            "expires_in",
            "refresh_expires_at",
          ],
          properties: {
            success: { type: "boolean", enum: [true] },
            admin: {
              type: "object",
              required: ["id", "email"],
              properties: {
                id: { type: "string", format: "uuid" },
                email: { type: "string", format: "email" },
              },
            },
            access_token: { type: "string" },
            refresh_token: { type: "string" },
            token_type: { type: "string", enum: ["Bearer"] },
            expires_in: { type: "integer", description: "Access token lifetime in seconds" },
            refresh_expires_at: { type: "string", format: "date-time" },
          },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, "../routes/**/*.ts"),
    path.join(__dirname, "../routes/**/*.js"),
  ],
});
