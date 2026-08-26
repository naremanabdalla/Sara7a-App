import helmet from "helmet";
import connectDB from "./DB/connection.js";
import { AuthRouter, MessagesRouter, UsersRouter } from "./Modules/index.js";
import { corsOptions } from "./Utils/cors/cors.utils.js";
import {
  globalErrorHandler,
  NotFoundException,
} from "./Utils/response/error.response.js";
import { successResponse } from "./Utils/response/success.response.js";
import cors from 'cors'
import path from "node:path";
import { attachLogger, attachRouterWithLogger } from "./Utils/loggers/morgan.logger.js";
import { access } from "node:fs";
const bootstrap = async (app, express) => {
  app.use(express.json(),cors(corsOptions()),helmet());
  
  await connectDB();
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

  app.all("/*dummy", (req, res) => {
    NotFoundException("Not Found Handler!");
  });
  app.use(globalErrorHandler);
};

export default bootstrap;
