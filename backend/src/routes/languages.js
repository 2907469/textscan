const router = require('express').Router();
const { Language } = require('../models');

router.get('/', async (req, res, next) => {
  try { res.json(await Language.findAll({ order: [['code', 'ASC']] })); } catch (e) { next(e); }
});

module.exports = router;
