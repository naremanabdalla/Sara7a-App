import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import connectDB from "./DB/connection.js";
import { AuthRouter, MessagesRouter, UsersRouter } from "./Modules/index.js";
import { corsOptions } from "./Utils/cors/cors.utils.js";
import { attachLogger } from "./Utils/loggers/morgan.logger.js";
import {
  globalErrorHandler,
  NotFoundException,
} from "./Utils/response/error.response.js";
import { successResponse } from "./Utils/response/success.response.js";

import { rateLimit } from "express-rate-limit";
import { customRateLimiter } from "./Middlewares/rate-limit.middleware.js";
import { redisConnection } from "./DB/redis-connection.js";
import swaggerUi from "swagger-ui-express";
import { swaggerDocument } from "./swagger.doc.js";

const limiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 2 minutes
  limit: 3, // Limit each IP to 3 requests per `window`
  handler: (req, res) => {
    return res
      .status(429)
      .json({ message: "Too many requests, please try again later." });
  },
  legacyHeaders: false,
  standardHeaders: "draft-8",
});

let dbPromise = null;
const ensureConnections = async () => {
  if (!dbPromise) {
    dbPromise = Promise.all([connectDB(), redisConnection()]).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
};

const bootstrap = async (app, express) => {
  app.use(
    express.json(),
    cors(corsOptions()),
    helmet({
      contentSecurityPolicy: false,
    }),
    // limiter
    customRateLimiter(),
  );

  // يضمن إن الـ DB و Redis متصلين قبل أي Route
  app.use(async (req, res, next) => {
    try {
      await ensureConnections();
      next();
    } catch (err) {
      return res
        .status(500)
        .json({ message: "DB/Redis init failed", error: err.message });
    }
  });

  app.get("/", (req, res) => {
    successResponse({
      res,
      statusCode: 200,
      message: "Welcome to sara7a App API",
    });
  });

  // attachRouterWithLogger(app,"/api/v1/auth", AuthRouter,"access.log")
  attachLogger(app);

  // run static files
  app.use("/uploads", express.static(path.resolve("./src/uploads")));
  app.use("/api/v1/auth", AuthRouter);
  app.use("/api/v1/messages", MessagesRouter);
  app.use("/api/v1/users", UsersRouter);

  const swaggerOptions = {
    customCssUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css",
    customJs: [
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js",
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js",
    ],
  };

  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, swaggerOptions),
  );

 app.all("/*dummy", (req, res) => {
  NotFoundException(`Not Found Handler! [${req.method}] ${req.originalUrl}`);
});

  app.use(globalErrorHandler);
};

export default bootstrap;