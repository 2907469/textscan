const { User, AuditLog } = require('../models');

exports.users = async (req, res, next) => {
  try {
    const items = await User.findAll({
      attributes: ['id', 'email', 'role', 'blocked', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
    res.json({ items });
  } catch (e) { next(e); }
};

exports.setBlocked = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
    if (user.id === req.user.id) return res.status(400).json({ error: 'Нельзя блокировать себя' });
    await user.update({ blocked: req.body.blocked });
    await AuditLog.create({ userId: req.user.id, action: req.body.blocked ? 'block_user' : 'unblock_user' });
    res.json({ id: user.id, email: user.email, blocked: user.blocked });
  } catch (e) { next(e); }
};
