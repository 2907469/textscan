const router = require('express').Router();
const auth = require('../middleware/auth');
const { postRuleRules } = require('../middleware/validate');
const ctrl = require('../controllers/postRuleController');

router.use(auth());
router.get('/', ctrl.list);
router.post('/', postRuleRules, ctrl.create);
router.patch('/:id', postRuleRules, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
