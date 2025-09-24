import { Schema, model, Document } from "mongoose";

export interface IRating extends Document {
  rating: number;
  comment: string;
  user: Schema.Types.ObjectId;
  resource: Schema.Types.ObjectId;
}

const ratingSchema = new Schema<IRating>(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resource: {
      type: Schema.Types.ObjectId,
      ref: "Resource",
      required: true,
    },
  },
  { timestamps: true },
);

// Ensure a user can only rate a resource once
ratingSchema.index({ user: 1, resource: 1 }, { unique: true });

const Rating = model<IRating>("Rating", ratingSchema);
export default Rating;
