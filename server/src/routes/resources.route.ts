import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/multer.middleware";
import ratingRouter from "./ratings.route";
import {
  addNewResource,
  getResources,
  getResource,
  updateResource,
  deleteResource,
} from "../controllers/resources.controller";

const router = Router();

router.use(authenticateUser);

router
  .route("/")
  .post(upload.single("resource"), addNewResource)
  .get(getResources);

router
  .route("/:resourceID")
  .get(getResource)
  .patch(upload.single("resource"), updateResource)
  .delete(deleteResource);

router.use("/:resourceID/reviews", ratingRouter);

export default router;
