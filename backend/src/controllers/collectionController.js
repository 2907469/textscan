const { Collection, Image } = require('../models');

exports.list = async (req, res, next) => {
  try {
    const items = await Collection.findAll({
      where: { userId: req.user.id },
      include: [{ model: Image, attributes: ['id'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(items.map((c) => ({
      id: c.id,
      name: c.name,
      color: c.color,
      description: c.description,
      itemsCount: c.Images ? c.Images.length : 0,
      createdAt: c.createdAt,
    })));
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, color = '#2563eb', description = '' } = req.body;
    const item = await Collection.create({ userId: req.user.id, name: name.trim(), color, description: description.trim() });
    res.status(201).json({ ...item.toJSON(), itemsCount: 0 });
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Collection.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!item) return res.status(404).json({ error: 'Коллекция не найдена' });
    const { name, color, description } = req.body;
    await item.update({
      name: name !== undefined ? name.trim() : item.name,
      color: color !== undefined ? color : item.color,
      description: description !== undefined ? description.trim() : item.description,
    });
    res.json(item);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Collection.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!item) return res.status(404).json({ error: 'Коллекция не найдена' });
    await item.destroy();
    res.status(204).end();
  } catch (e) { next(e); }
};
