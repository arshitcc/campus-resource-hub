import type { Response } from "express";
import asyncHandler from "../utils/async-handler";
import { ApiResponse } from "../utils/api-response";
import { ApiError } from "../utils/api-error";
import { uploadFile, deleteFile } from "../utils/cloudinary";
import { CustomRequest } from "../models/users.model";
import { Resource } from "../models/resources.model";
import mongoose from "mongoose";

const addNewResource = asyncHandler(
  async (req: CustomRequest, res: Response) => {
    const { title, shortDescription, longDescription, tags } = req.body;

    const resourceFile = req.file;

    if (!resourceFile) {
      throw new ApiError(400, "Please provide a resource .");
    }

    const file = await uploadFile(resourceFile.path);

    const resource = await Resource.create({
      title,
      shortDescription,
      longDescription,
      tags,
      file,
      uploader: req.user._id?.toString(),
    });

    return res
      .status(200)
      .json(
        new ApiResponse(200, true, "Resource added successfully!!", resource),
      );
  },
);

const getResources = asyncHandler(async (req: CustomRequest, res: Response) => {
  const {
    page = 1,
    limit = 10,
    tags,
    college,
    semester,
    course,
    subject,
    branch,
    sortBy = "createdAt",
    sortOrder = "desc",
    searchTerm,
  } = req.query;

  const matchStage: mongoose.PipelineStage.Match = { $match: {} };

  const addIdFilter = (field: string, value: any) => {
    if (value && mongoose.isValidObjectId(value)) {
      matchStage.$match[field] = new mongoose.Types.ObjectId(value as string);
    }
  };

  addIdFilter("college", college);
  addIdFilter("semester", semester);
  addIdFilter("course", course);
  addIdFilter("subject", subject);
  addIdFilter("branch", branch);

  if (searchTerm && typeof searchTerm === "string") {
    matchStage.$match.$or = [
      { title: { $regex: searchTerm, $options: "i" } },
      { shortDescription: { $regex: searchTerm, $options: "i" } },
    ];
  }

  if (typeof tags === "string" && tags.trim() !== "") {
    const allTags = tags.split(",").map((t) => t.trim());
    matchStage.$match.tags = { $in: allTags };
  }

  const sortStage: mongoose.PipelineStage.Sort = {
    $sort: {
      [sortBy as string]: sortOrder === "asc" ? 1 : -1,
    },
  };

  const pageNumber = parseInt(page as string, 10);
  const limitNumber = parseInt(limit as string, 10);
  const skip = (pageNumber - 1) * limitNumber;

  const pipeline = [
    matchStage,
    {
      $lookup: {
        from: "users",
        localField: "uploader",
        foreignField: "_id",
        as: "uploader",
      },
    },
    {
      $lookup: {
        from: "colleges",
        localField: "college",
        foreignField: "_id",
        as: "college",
      },
    },
    {
      $lookup: {
        from: "courses",
        localField: "course",
        foreignField: "_id",
        as: "course",
      },
    },
    {
      $lookup: {
        from: "branches",
        localField: "branch",
        foreignField: "_id",
        as: "branch",
      },
    },
    {
      $lookup: {
        from: "semesters",
        localField: "semester",
        foreignField: "_id",
        as: "semester",
      },
    },
    {
      $lookup: {
        from: "subjects",
        localField: "subject",
        foreignField: "_id",
        as: "subject",
      },
    },

    { $unwind: { path: "$uploader", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$college", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$branch", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$semester", preserveNullAndEmptyArrays: true } },
    { $unwind: { path: "$subject", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        "uploader.password": 0,
        "uploader.refreshToken": 0,
        "uploader.emailVerificationToken": 0,
        "uploader.emailVerificationExpiry": 0,
        "uploader.forgotPasswordToken": 0,
        "uploader.forgotPasswordExpiry": 0,
        "college.admin": 0,
      },
    },

    sortStage,

    {
      $facet: {
        metadata: [{ $count: "totalDocuments" }],
        data: [{ $skip: skip }, { $limit: limitNumber }],
      },
    },
  ];

  const results = await Resource.aggregate(pipeline);

  const resources = results[0].data;
  const totalDocuments = results[0].metadata[0]?.totalDocuments || 0;
  const totalPages = Math.ceil(totalDocuments / limitNumber);

  if (!resources) {
    throw new ApiError(404, "Resources not found");
  }

  return res.status(200).json(
    new ApiResponse(200, true, "Resources fetched successfully", {
      resources,
      pagination: {
        totalDocuments,
        totalPages,
        currentPage: pageNumber,
        limit: limitNumber,
      },
    }),
  );
});

const getResource = asyncHandler(async (req: CustomRequest, res: Response) => {
  const { resourceID } = req.params;

  const resource = await Resource.findById(resourceID);
  if (!resource) {
    throw new ApiError(404, "Sorry! Resource File not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, true, "Resource Fetched Successfully", resource),
    );
});

const updateResource = asyncHandler(
  async (req: CustomRequest, res: Response) => {
    const { resourceID } = req.params;

    const resource = await Resource.findById(resourceID);

    if (!resource) {
      throw new ApiError(404, "Sorry! Resource File not found");
    }

    if (resource.uploader.toString() !== req.user._id?.toString()) {
      throw new ApiError(
        403,
        "Sorry! This is not your file so you cannot modify it.",
      );
    }

    const resourceFile = req.file;

    if (!resourceFile) {
      throw new ApiError(400, "Please provide a resource .");
    }

    const file = await uploadFile(resourceFile.path);

    const updatedResource = await Resource.findByIdAndUpdate(
      resourceID,
      {
        $set: {
          file,
        },
      },
      { new: true },
    );

    await deleteFile(resource.file.public_id, resource.file.resource_type);

    return res
      .status(200)
      .json(new ApiResponse(200, true, "Resource Updated", updatedResource));
  },
);

const deleteResource = asyncHandler(
  async (req: CustomRequest, res: Response) => {
    const { resourceID } = req.params;

    const resource = await Resource.findById(resourceID);

    if (!resource) {
      throw new ApiError(404, "Sorry! Resource File not found");
    }

    if (resource.uploader.toString() !== req.user._id?.toString()) {
      throw new ApiError(
        403,
        "Sorry! This is not your file so you cannot modify it.",
      );
    }

    await deleteFile(resource.file.public_id, resource.file.resource_type);

    await Resource.findByIdAndDelete(resourceID);

    return res.status(200).json(new ApiResponse(200, true, "Resource Deleted"));
  },
);

export {
  addNewResource,
  getResources,
  getResource,
  updateResource,
  deleteResource,
};
