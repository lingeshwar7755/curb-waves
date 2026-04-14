import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { createError } from "../utils/createError.js";

export async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      throw createError(401, "Authentication required");
    }

    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.userId);

    if (!user) {
      throw createError(401, "User no longer exists");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.status ? error : createError(401, "Invalid token"));
  }
}
