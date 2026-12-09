const { PostRule } = require('../models');

exports.list = async (req, res, next) => {
  try {
    const items = await PostRule.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(items);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { title, pattern, replacement = '', isRegex = false, isActive = true } = req.body;
    const item = await PostRule.create({
      userId: req.user.id,
      title: title.trim(),
      pattern,
      replacement,
      isRegex: Boolean(isRegex),
      isActive: Boolean(isActive),
    });
    res.status(201).json(item);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const item = await PostRule.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!item) return res.status(404).json({ error: 'Правило не найдено' });
    const { title, pattern, replacement, isRegex, isActive } = req.body;
    await item.update({
      title: title !== undefined ? title.trim() : item.title,
      pattern: pattern !== undefined ? pattern : item.pattern,
      replacement: replacement !== undefined ? replacement : item.replacement,
      isRegex: isRegex !== undefined ? Boolean(isRegex) : item.isRegex,
      isActive: isActive !== undefined ? Boolean(isActive) : item.isActive,
    });
    res.json(item);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await PostRule.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!item) return res.status(404).json({ error: 'Правило не найдено' });
    await item.destroy();
    res.status(204).end();
  } catch (e) { next(e); }
};
