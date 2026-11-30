const fs = require('fs');
const { Image, Recognition } = require('../models');
const { recognize } = require('../services/ocrService');

const withImage = (userId) => [{ model: Image, as: 'image', where: { userId }, attributes: ['id', 'originalName', 'sizeBytes'] }];

async function runRecognition(task, image) {
  const started = Date.now();
  try {
    const { text, confidence } = await recognize(image.storedPath, task.languageCode);
    await task.update({ text, confidence, status: 'done', durationMs: Date.now() - started });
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
    const image = await Image.create({
      userId: req.user.id,
      originalName: req.file.originalname,
      storedPath: req.file.path,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
    });
    const task = await Recognition.create({ imageId: image.id, languageCode: req.body.lang || 'rus+eng' });
    res.status(202).json({ id: task.id, status: task.status });
    runRecognition(task, image); // фоновая обработка
  } catch (e) { next(e); }
};

exports.list = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
    const { rows, count } = await Recognition.findAndCountAll({
      include: withImage(req.user.id),
      attributes: ['id', 'status', 'confidence', 'languageCode', 'durationMs', 'createdAt'],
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
    await item.update({ text: req.body.text });
    res.json(item);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await findOwn(req);
    if (!item) return res.status(404).json({ error: 'Запись не найдена' });
    const image = await Image.findByPk(item.imageId);
    await image.destroy(); // каскадно удалит и запись распознавания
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
