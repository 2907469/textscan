const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, AuditLog } = require('../models');

const publicUser = (u) => ({ id: u.id, email: u.email, role: u.role });

exports.register = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (await User.findOne({ where: { email } })) {
      return res.status(409).json({ error: 'Адрес уже зарегистрирован' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, passwordHash });
    await AuditLog.create({ userId: user.id, action: 'register' });
    res.status(201).json(publicUser(user));
  } catch (e) { next(e); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    const ok = user && await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Неверный email или пароль' });
    if (user.blocked) return res.status(403).json({ error: 'Учетная запись заблокирована' });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    await AuditLog.create({ userId: user.id, action: 'login' });
    res.json({ token, user: publicUser(user) });
  } catch (e) { next(e); }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user || user.blocked) return res.status(401).json({ error: 'Сессия недействительна' });
    res.json(publicUser(user));
  } catch (e) { next(e); }
};
