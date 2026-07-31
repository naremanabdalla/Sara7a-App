import connectDB from "./DB/connection.js";
import { AuthRouter, MessagesRouter, UsersRouter } from "./Modules/index.js";
import {
  globalErrorHandler,
  NotFoundException,
} from "./Utils/response/error.response.js";
import { successResponse } from "./Utils/response/success.response.js";
import cors from 'cors'
const bootstrap = async (app, express) => {
  app.use(express.json(),cors());
  
  await connectDB();
  app.get("/", (req, res) => {
    successResponse({
      res,
      statusCode: 201,
      message: "Welcome to sara7a App API",
    });
  });
  app.use("/api/v1/auth", AuthRouter);
  app.use("/api/v1/messages", MessagesRouter);
  app.use("/api/v1/users", UsersRouter);

  app.all("/*dummy", (req, res) => {
    NotFoundException("Not Found Handler!");
  });
  app.use(globalErrorHandler);
};

export default bootstrap;
