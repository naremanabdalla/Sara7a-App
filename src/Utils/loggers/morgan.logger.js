import fs from "node:fs";
import path from "node:path";
import morgan from "morgan";

const _dirname = path.resolve();

export function attachRouterWithLogger(app, routerPath, router, logFileName) {
  const logStream = fs.createWriteStream(
    path.resolve(_dirname, "./src/loggers", logFileName),
    { flags: "a" },
  );
  app.use(routerPath, morgan("combined", { stream: logStream }), router);
  app.use(routerPath, morgan("dev"), router);
}


export function attachLogger(app) {
  const streams = {};

  app.use((req, res, next) => {
    const originalWrite = res.write;
    const originalEnd = res.end;

    const routeParts = req.originalUrl.split("/");

    // /api/v1/auth/login
    // routeParts = ["", "api", "v1", "auth", "login"]

    const routeName = routeParts[3] || "general";

    const fileName = `${routeName}.log`;

    if (!streams[fileName]) {
      streams[fileName] = fs.createWriteStream(
        path.resolve(_dirname, "./src/loggers", fileName),
        { flags: "a" }
      );
    }

    const logStream = streams[fileName];

    const chunks = [];

    res.write = function (chunk, ...args) {
      chunks.push(chunk);
      return originalWrite.call(this, chunk, ...args);
    };

    res.end = function (chunk, ...args) {
      if (chunk) chunks.push(chunk);

      logStream.write(
        `${new Date().toISOString()} ${req.method} ${req.originalUrl} ${res.statusCode}\n`
      );

      return originalEnd.call(this, chunk, ...args);
    };

    next();
  });
}