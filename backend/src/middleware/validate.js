import { validationResult } from 'express-validator';

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  res.status(422);
  throw new Error(errors.array().map((error) => error.msg).join(', '));
};

export default validate;
