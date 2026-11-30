const router = require('express').Router();
const auth = require('../middleware/auth');
const { blockRules } = require('../middleware/validate');
const ctrl = require('../controllers/adminController');

router.use(auth(['admin']));
router.get('/users', ctrl.users);
router.patch('/users/:id', blockRules, ctrl.setBlocked);

module.exports = router;
