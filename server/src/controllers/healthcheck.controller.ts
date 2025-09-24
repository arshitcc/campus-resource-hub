import { Request, Response } from "express";
import asyncHandler from "../utils/async-handler";

const checkHealth = asyncHandler((req: Request, res: Response) => {
  res.status(200).send("Server is up and running");
});

export default checkHealth;
