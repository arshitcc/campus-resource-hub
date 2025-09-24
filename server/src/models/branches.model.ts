import mongoose from "mongoose";

export interface IBranch {
  name: string;
  course: mongoose.Types.ObjectId;
}

const branchSchema = new mongoose.Schema<IBranch>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
  },
  { timestamps: true },
);

branchSchema.index({ name: 1, course: 1 }, { unique: true });

export const Branch = mongoose.model<IBranch>("Branch", branchSchema);
