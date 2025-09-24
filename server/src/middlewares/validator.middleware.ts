import type { NextFunction, Request, Response } from "express";
import type { ZodError, ZodSchema, z } from "zod/v4";
import { ApiError } from "../utils/api-error";

export const RequestSource = {
  BODY: "body",
  QUERY: "query",
  PARAMS: "params",
  HEADERS: "headers",
} as const;

export const AvailableRequestSources = Object.values(RequestSource);
export type RequestSource = (typeof AvailableRequestSources)[number];

export const validate = (
  schema: ZodSchema,
  src: RequestSource = RequestSource.BODY,
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await schema.parse(req[src]);
      Object.assign(req[src], data);
      next();
    } catch (error: ZodError | ApiError | any) {
      const errorMessages = error.issues?.map(
        (err: z.ZodIssue) => err.message,
      ) || ["Validation failed"];
      throw new ApiError(400, "Validation Error", errorMessages);
    }
  };
};
