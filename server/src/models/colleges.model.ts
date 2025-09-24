import mongoose from "mongoose";
import { IUser } from "./users.model";

export interface ICollege extends Document {
  name: string;
  address: string;
  admin: IUser;
}

const collegeSchema = new mongoose.Schema<ICollege>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
);

export const College = mongoose.model<ICollege>("College", collegeSchema);
