import { body, param, validationResult } from 'express-validator';
import type { Request, Response, NextFunction } from 'express';

export const PHONE_REGEX = /^[+]?[0-9\s\-().]{7,20}$/;

export function handleValidationErrors(req: Request, res: Response, next: NextFunction): void {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((item) => ({
      field: 'path' in item ? item.path : 'unknown',
      message: item.msg,
    }));
    res.status(400).json({
      success: false,
      error: errors[0]?.message || 'Validation failed.',
      code: 'VALIDATION_ERROR',
      details: errors,
    });
    return;
  }
  next();
}

export const studentIdParamValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Student ID must be a positive integer.')
    .toInt(),
  handleValidationErrors,
];

export const notificationIdParamValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Notification ID must be a positive integer.')
    .toInt(),
  handleValidationErrors,
];

export const studentBodyValidators = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .isLength({ max: 180 })
    .withMessage('Email address must be at most 180 characters.')
    .customSanitizer((value: string) => value.toLowerCase()),
  body('department')
    .trim()
    .notEmpty()
    .withMessage('Department is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be between 2 and 100 characters.'),
  body('year')
    .notEmpty()
    .withMessage('Academic year is required.')
    .isInt({ min: 1, max: 6 })
    .withMessage('Academic year must be an integer between 1 and 6.')
    .toInt(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(PHONE_REGEX)
    .withMessage('Please provide a valid phone number (7 to 20 digits/symbols).'),
  handleValidationErrors,
];
