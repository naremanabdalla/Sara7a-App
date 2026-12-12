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
import YAML from "yamljs";

const limiter = rateLimit({
  windowMs: 2 * 60 * 1000, // 2 minutes
  limit: 3, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
  handler: (req, res) => {
    return res
      .status(429)
      .json({ message: "Too many requests, please try again later." });
  },
  legacyHeaders: false,
  standardHeaders: "draft-8",
});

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

  await connectDB();
  await redisConnection();

  app.get("/", (req, res) => {
    successResponse({
      res,
      statusCode: 201,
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

  const swaggerDocument = YAML.load(path.resolve("./swagger.yaml"));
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
    NotFoundException("Not Found Handler!");
  });
  app.use(globalErrorHandler);
};

export default bootstrap;