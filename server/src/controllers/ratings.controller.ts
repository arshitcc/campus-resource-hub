import type { Response } from "express";
import asyncHandler from "../utils/async-handler";
import { ApiResponse } from "../utils/api-response";
import { ApiError } from "../utils/api-error";
import { CustomRequest } from "../models/users.model";
import { Resource } from "../models/resources.model";
import mongoose from "mongoose";
import Rating from "../models/rating.model";

const getRatings = asyncHandler(async (req: CustomRequest, res: Response) => {
  const { resourceID } = req.params;

  const ratings = await Rating.aggregate([
    {
      $match: {
        resource: new mongoose.Types.ObjectId(resourceID),
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "user",
        foreignField: "_id",
        as: "user",
        pipeline: [
          {
            $project: {
              password: 0,
              refreshToken: 0,
              emailVerificationToken: 0,
              emailVerificationExpiry: 0,
              forgotPasswordToken: 0,
              forgotPasswordExpiry: 0,
            },
          },
        ],
      },
    },
    {
      $unwind: "$user",
    },
  ]);

  if (!ratings) {
    throw new ApiError(404, "Ratings not found");
  }

  return res.status(200).json(
    new ApiResponse(200, true, "Ratings fetched successfully", {
      ratings,
    }),
  );
});

const addRating = asyncHandler(async (req: CustomRequest, res: Response) => {
  const { resourceID } = req.params;

  const resource = await Resource.findById(resourceID);

  if (!resource) {
    throw new ApiError(404, "Sorry! Resource File not found");
  }

  const { rating, comment } = req.body;

  await Rating.create({
    rating,
    comment,
    user: req.user._id?.toString(),
    resource: resourceID,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Thanks! For your rating."));
});

const updateRating = asyncHandler(async (req: CustomRequest, res: Response) => {
  const { reviewID } = req.params;

  const existingRating = await Rating.findById(reviewID);

  if (!existingRating) {
    throw new ApiError(404, "Your rating not exist for this resource.");
  }

  if (existingRating.user.toString() !== req.user._id?.toString()) {
    throw new ApiError(403, "You are not allowed to change this rating.");
  }

  const { rating, comment } = req.body;

  const updatedRating = await Rating.findByIdAndUpdate(
    reviewID,
    {
      $set: {
        rating,
        comment,
      },
    },
    { new: true },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        true,
        "Your Rating has been updated successfully",
        updatedRating,
      ),
    );
});

const deleteRating = asyncHandler(async (req: CustomRequest, res: Response) => {
  const { reviewID } = req.params;

  const existingRating = await Rating.findById(reviewID);

  if (!existingRating) {
    throw new ApiError(404, "Your rating not exist for this resource.");
  }

  if (existingRating.user.toString() !== req.user._id?.toString()) {
    throw new ApiError(403, "You are not allowed to delete this rating.");
  }

  await Rating.findByIdAndDelete(reviewID);

  return res
    .status(200)
    .json(new ApiResponse(200, true, "Your Rating has been deleted"));
});

export { getRatings, addRating, updateRating, deleteRating };
