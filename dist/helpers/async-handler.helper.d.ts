import { Request, Response, NextFunction } from "express";
type ExpressRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<any>;
export declare function asyncHandler(handler: ExpressRouteHandler): (req: Request, res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=async-handler.helper.d.ts.map