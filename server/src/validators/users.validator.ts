import { z } from "zod/v4";
import { AvailableUserRoles, UserRolesEnum } from "../constants/index";
import mongoose from "mongoose";

export const userRegisterSchema = z.object({
  email: z.email("Please enter a valid email").trim(),

  fullname: z
    .string({ error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),

  username: z
    .string({ error: "Username is required" })
    .trim()
    .min(5, "Username must be at least 5 characters")
    .max(60, "Username must be at most 60 characters"),

  password: z
    .string({ error: "Password is required" })
    .trim()
    .min(8, "Password must be at least 8 characters")
    .max(50, "Password must be at most 50 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(
      /[!@#$%^&*]/,
      "Password must contain at least one special character",
    ),
});

export const userLoginSchema = z.object({
  user: z
    .string({ error: "Username or Email is required" })
    .trim()
    .min(5, "Username or Email must be at least 5 characters")
    .max(60, "Username or Email must be at most 60 characters"),

  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be at least 8 characters"),
});

export const userChangeCurrentPasswordSchema = z
  .object({
    oldPassword: z
      .string({ error: "Old password is required" })
      .min(8, "Password must be at least 8 characters"),
    newPassword: z
      .string({ error: "New password is required" })
      .min(8, "Password must be at least 8 characters"),
  })
  .refine((data) => data.oldPassword !== data.newPassword, {
    message: "New password must be different from the old password",
    path: ["body", "newPassword"],
  });

export const userForgotPasswordRequestSchema = z.object({
  user: z
    .string({ error: "Username or Email is required" })
    .trim()
    .min(5, "Username or Email must be at least 5 characters")
    .max(60, "Username or Email must be at most 60 characters"),
});

export const userResetForgottenPasswordSchema = z.object({
  newPassword: z
    .string({ error: "New password is required" })
    .min(8, "Password must be at least 8 characters"),
});

export const userAssignRoleSchema = z.object({
  role: z.enum(AvailableUserRoles),
});

export const updateUserProfileSchema = z.object({
  fullname: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters")
    .optional(),

  username: z
    .string()
    .trim()
    .min(5, "Username must be at least 5 characters")
    .max(60, "Username must be at most 60 characters")
    .optional(),

  email: z.string().trim().email("Please enter a valid email").optional(),

  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{1,14}$/, "Please enter a valid E.164 phone number")
    .optional(),

  address: z.string().trim().optional(),
});

// A dynamic schema for validating MongoDB ObjectIDs in path parameters
export const mongoIdPathVariableSchema = (paramName: string) =>
  z.object({
    [paramName]: z.string().refine((val) => {
      return mongoose.Types.ObjectId.isValid(val);
    }, `Invalid MongoDB ObjectId in path parameter: ${paramName}`),
  });
