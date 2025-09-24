import mongoose, { Document } from "mongoose";
import { File } from "./users.model";

export interface IResource extends Document {
  title: string;
  shortDescription: string;
  longDescription: string;
  college: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  branch: mongoose.Types.ObjectId;
  semester: mongoose.Types.ObjectId;
  subject: mongoose.Types.ObjectId;
  tags: string[];
  downloads: number;
  averageRating: number;
  file: File;
  uploader: mongoose.Types.ObjectId;
}

const resourceSchema = new mongoose.Schema<IResource>(
  {
    title: {
      type: String,
      required: true,
    },
    shortDescription: {
      type: String,
      required: true,
      maxLength: 100,
    },
    longDescription: {
      type: String,
      maxLength: 1000,
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
    },
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Semester",
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
    },
    tags: [String],
    downloads: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    file: {
      public_id: {
        type: String,
        required: true,
      },
      resource_type: {
        type: String,
        required: true,
      },
      url: {
        type: String,
        required: true,
      },
      format: {
        type: String,
        required: true,
      },
    },
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

export const Resource = mongoose.model<IResource>("Resource", resourceSchema);
