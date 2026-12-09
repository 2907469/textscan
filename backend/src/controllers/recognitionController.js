const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const { Image, Recognition, Collection, PostRule } = require('../models');
const { recognize } = require('../services/ocrService');

const withImage = (userId, collectionId) => [{
  model: Image,
  as: 'image',
  where: collectionId ? { userId, collectionId } : { userId },
  attributes: ['id', 'originalName', 'sizeBytes', 'collectionId', 'mimeType'],
  include: [{ model: Collection, as: 'collection', attributes: ['id', 'name', 'color'] }],
}];

function applyRules(rawText, rules) {
  let result = rawText || '';
  for (const r of rules) {
    if (!r.isActive || !r.pattern) continue;
    try {
      if (r.isRegex) {
        result = result.replace(new RegExp(r.pattern, 'g'), r.replacement);
      } else {
        result = result.split(r.pattern).join(r.replacement);
      }
    } catch {
      // Пропускаем некорректное регулярное выражение
    }
  }
  return result;
}

async function runRecognition(task, image, userId) {
  const started = Date.now();
  try {
    const { text, confidence } = await recognize(image.storedPath, task.languageCode);
    const rules = await PostRule.findAll({ where: { userId, isActive: true } });
    const processedText = applyRules(text, rules);
    await task.update({ text: processedText, confidence, status: 'done', durationMs: Date.now() - started });
  } catch (e) {
    console.error('OCR error:', e.message);
    await task.update({ status: 'failed', durationMs: Date.now() - started });
  }
}

async function findOwn(req) {
  return Recognition.findOne({ where: { id: req.params.id }, include: withImage(req.user.id) });
}

exports.create = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Файл изображения обязателен' });
    const collectionId = req.body.collectionId || null;
    if (collectionId) {
      const col = await Collection.findOne({ where: { id: collectionId, userId: req.user.id } });
      if (!col) return res.status(404).json({ error: 'Указанная коллекция не найдена' });
    }
    const image = await Image.create({
      userId: req.user.id,
      collectionId,
      originalName: req.file.originalname,
      storedPath: req.file.path,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
    });
    const task = await Recognition.create({ imageId: image.id, languageCode: req.body.lang || 'rus+eng' });
    res.status(202).json({ id: task.id, status: task.status });
    runRecognition(task, image, req.user.id);
  } catch (e) { next(e); }
};

exports.list = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 50);
    const q = (req.query.q || '').trim();
    const lang = (req.query.lang || '').trim();
    const collectionId = (req.query.collectionId || '').trim() || null;

    const where = {};
    if (q) where.text = { [Op.iLike]: `%${q}%` };
    if (lang && lang !== 'all') where.languageCode = lang;

    const { rows, count } = await Recognition.findAndCountAll({
      where,
      include: withImage(req.user.id, collectionId),
      attributes: ['id', 'status', 'confidence', 'languageCode', 'durationMs', 'text', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });
    res.json({ items: rows, total: count, page, limit });
  } catch (e) { next(e); }
};

exports.get = async (req, res, next) => {
  try {
    const item = await findOwn(req);
    if (!item) return res.status(404).json({ error: 'Запись не найдена' });
    res.json(item);
  } catch (e) { next(e); }
};

exports.updateText = async (req, res, next) => {
  try {
    const item = await findOwn(req);
    if (!item) return res.status(404).json({ error: 'Запись не найдена' });
    if (req.body.text !== undefined) {
      await item.update({ text: req.body.text });
    }
    if (req.body.collectionId !== undefined) {
      const image = await Image.findByPk(item.imageId);
      await image.update({ collectionId: req.body.collectionId || null });
    }
    const updated = await findOwn(req);
    res.json(updated);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await findOwn(req);
    if (!item) return res.status(404).json({ error: 'Запись не найдена' });
    const image = await Image.findByPk(item.imageId);
    await image.destroy();
    fs.promises.unlink(image.storedPath).catch(() => {});
    res.status(204).end();
  } catch (e) { next(e); }
};

exports.download = async (req, res, next) => {
  try {
    const item = await findOwn(req);
    if (!item) return res.status(404).json({ error: 'Запись не найдена' });
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="recognition-${item.id}.txt"`);
    res.send(item.text || '');
  } catch (e) { next(e); }
};

exports.previewImage = async (req, res, next) => {
  try {
    const item = await findOwn(req);
    if (!item) return res.status(404).json({ error: 'Запись не найдена' });
    const image = await Image.findByPk(item.imageId);
    if (!image || !fs.existsSync(image.storedPath)) {
      return res.status(404).json({ error: 'Файл изображения не найден на диске' });
    }
    res.setHeader('Content-Type', image.mimeType);
    return res.sendFile(path.resolve(image.storedPath));
  } catch (e) { next(e); }
};
