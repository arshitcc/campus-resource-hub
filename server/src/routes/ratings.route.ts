import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware";

const router = Router({ mergeParams: true });

router.route("/").get(getRatings).post(addRating);
router.route("/:ratingID").patch(updateRating).delete(deleteRating);

export default router;
