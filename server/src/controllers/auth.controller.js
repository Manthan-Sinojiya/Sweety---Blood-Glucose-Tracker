// src/controllers/auth.controller.js
const authService = require('../services/auth.service');
const { registerSchema, loginSchema, validate } = require('../validators/auth.validator');

async function register(req, res, next) {
  try {
    const data = validate(registerSchema, req.body);
    const user = await authService.register(data);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const data = validate(loginSchema, req.body);
    const result = await authService.login(data);
    res.json(result); // { token, user }
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
