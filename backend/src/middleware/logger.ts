import { Request, Response, NextFunction } from "express";

const logger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  // Log request details
  console.log(`Before: [${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);

  if (Object.keys(req.query).length > 0) {
    console.log("Query Params:", req.query);
  }

  if (Object.keys(req.body).length > 0) {
    console.log("Body:", req.body);
  }

  // After response is sent
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `After: [${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${
        res.statusCode
      } (${duration}ms)`
    );
  });

  next();
};

export default logger;
