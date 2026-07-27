import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { getPrometheusMetrics } from "@/lib/monitoring";

const router = Router();

router.get("/", asyncHandler(async (_req, res) => {
  res.set("Content-Type", "text/plain");
  res.send(getPrometheusMetrics());
}));

export { router };
