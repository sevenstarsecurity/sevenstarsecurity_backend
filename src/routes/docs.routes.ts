import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "@/lib/swagger";

const router = Router();

router.use("/ui", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

router.get("/", asyncHandler(async (_req) => {
  return { success: true, data: swaggerSpec, statusCode: 200 };
}));

export { router };
