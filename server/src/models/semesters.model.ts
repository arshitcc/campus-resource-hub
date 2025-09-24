import mongoose, { Schema, model, Document } from "mongoose";

export interface ISemester extends Document {
  name: string;
  branch: mongoose.Types.ObjectId;
}

const semesterSchema = new Schema<ISemester>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
  },
  { timestamps: true },
);

semesterSchema.index({ name: 1, branch: 1 }, { unique: true });

export const Semester = model<ISemester>("Semester", semesterSchema);
