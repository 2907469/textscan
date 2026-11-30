const router = require('express').Router();
const auth = require('../middleware/auth');
const { registerRules, loginRules } = require('../middleware/validate');
const ctrl = require('../controllers/authController');

router.post('/register', registerRules, ctrl.register);
router.post('/login', loginRules, ctrl.login);
router.get('/me', auth(), ctrl.me);

module.exports = router;
