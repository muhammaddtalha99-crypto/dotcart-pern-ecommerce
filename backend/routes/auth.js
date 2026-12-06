const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { asyncHandler, httpError } = require("../middleware/error");

const router = express.Router();

// strong password rule (the frontend shows the same checklist)
// at least 8 characters, with a lowercase letter, an uppercase letter, a digit and a symbol
const passwordProblem = (pw) => {
  if (typeof pw !== "string" || pw.length < 8)
    return "Password must be at least 8 characters";
  if (!/[a-z]/.test(pw)) return "Password needs a lowercase letter";
  if (!/[A-Z]/.test(pw)) return "Password needs an uppercase letter";
  if (!/\d/.test(pw)) return "Password needs a number";
  if (!/[^A-Za-z0-9]/.test(pw)) return "Password needs a symbol like ! @ # $";
  return null;
};

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const send = (res, user, status = 200) =>
  res.status(status).json({
    token: sign(user.id),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      throw httpError(400, "Name, email and password are required");
    const problem = passwordProblem(password);
    if (problem) throw httpError(400, problem);
    const exists = await User.findOne({ where: { email: String(email).trim().toLowerCase() } });
    if (exists) throw httpError(409, "An account with this email already exists");
    const user = await User.create({ name, email, password }); // role is always "user" here
    // no token here: the user must log in after registering
    res.status(201).json({
      message: "Account created. Please log in.",
      user: { id: user.id, name: user.name, email: user.email },
    });
  }),
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
      throw httpError(400, "Email and password are required");
    const user = await User.scope("withPassword").findOne({
      where: { email: String(email).trim().toLowerCase() },
    });
    if (!user || !(await user.matchPassword(password)))
      throw httpError(401, "Wrong email or password");
    send(res, user);
  }),
);

router.get("/me", protect, (req, res) => {
  const u = req.user;
  res.json({ user: { id: u.id, name: u.name, email: u.email, role: u.role } });
});

module.exports = router;
