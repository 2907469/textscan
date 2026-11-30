const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  return res.status(422).json({
    error: 'Ошибка валидации',
    errors: result.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

exports.registerRules = [
  body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Пароль: от 8 до 72 символов'),
  validate,
];
exports.loginRules = [
  body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
  body('password').notEmpty().withMessage('Введите пароль'),
  validate,
];
exports.langRules = [
  body('lang').optional().isIn(['rus', 'eng', 'rus+eng']).withMessage('Недопустимый язык'),
  validate,
];
exports.textRules = [
  body('text').isString().withMessage('Поле text обязательно').isLength({ max: 200000 }),
  validate,
];
exports.blockRules = [body('blocked').isBoolean().withMessage('Поле blocked: true/false'), validate];
