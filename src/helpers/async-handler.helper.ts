import { Request, Response, NextFunction } from "express";
import { logger } from "@/lib/logger";

type ExpressRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<any>;

export function asyncHandler(handler: ExpressRouteHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    handler(req, res, next)
      .then((result) => {
        const executionTime = `${Date.now() - startTime}ms`;
        const status = result?.statusCode || 200;
        logger.request({
          timestamp: new Date().toISOString(),
          method: req.method,
          route: req.path,
          status,
          executionTime,
        });
        if (result && typeof result === "object" && "statusCode" in result) {
          res.status(result.statusCode).json(result);
        }
      })
      .catch(next);
  };
}
