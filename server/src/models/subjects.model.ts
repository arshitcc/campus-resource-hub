import mongoose, { Document, Schema } from "mongoose";

export interface ISubject extends Document {
  name: string;
  semester: mongoose.Types.ObjectId;
}

const subjectSchema = new Schema<ISubject>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    semester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Semester",
      required: true,
    },
  },
  { timestamps: true }
);

subjectSchema.index({ name: 1, semester: 1 }, { unique: true });

export const Subject = mongoose.model<ISubject>("Subject", subjectSchema);