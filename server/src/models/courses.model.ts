import mongoose, { Document } from "mongoose";

export interface ICourse extends Document {
  name: string;
}

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
  },
  { timestamps: true },
);

courseSchema.index({ name: 1, college: 1 }, { unique: true });

export const Course = mongoose.model<ICourse>("Course", courseSchema);
