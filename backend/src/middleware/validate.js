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
  body('text').optional().isString().withMessage('Поле text должно быть строкой').isLength({ max: 200000 }),
  validate,
];
exports.blockRules = [body('blocked').isBoolean().withMessage('Поле blocked: true/false'), validate];

exports.collectionRules = [
  body('name').isString().trim().isLength({ min: 1, max: 100 }).withMessage('Название коллекции: от 1 до 100 символов'),
  body('color').optional().matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Цвет должен быть в формате HEX (#RRGGBB)'),
  body('description').optional().isString().isLength({ max: 255 }),
  validate,
];

exports.postRuleRules = [
  body('title').isString().trim().isLength({ min: 1, max: 100 }).withMessage('Название правила обязательно'),
  body('pattern').isString().isLength({ min: 1, max: 255 }).withMessage('Шаблон поиска обязателен'),
  body('replacement').optional().isString().isLength({ max: 255 }),
  body('isRegex').optional().isBoolean(),
  body('isActive').optional().isBoolean(),
  validate,
];
