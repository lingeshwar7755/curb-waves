import { getSessionUser, login, signup } from "../services/authService.js";
import { createError } from "../utils/createError.js";

function validateAuthInput(body, includeDisplayName = false) {
  if (!body?.email || !String(body.email).includes("@")) {
    throw createError(400, "Valid email is required");
  }
  if (!body?.password || String(body.password).length < 6) {
    throw createError(400, "Password must be at least 6 characters");
  }
  if (includeDisplayName && (!body?.displayName || String(body.displayName).trim().length < 2)) {
    throw createError(400, "Display name must be at least 2 characters");
  }
}

export async function signupController(req, res) {
  validateAuthInput(req.body, true);
  const result = await signup(req.body);
  res.status(201).json(result);
}

export async function loginController(req, res) {
  validateAuthInput(req.body);
  const result = await login(req.body);
  res.json(result);
}

export async function meController(req, res) {
  res.json({ user: getSessionUser(req.user) });
}
