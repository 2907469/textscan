const router = require('express').Router();
const auth = require('../middleware/auth');
const { collectionRules } = require('../middleware/validate');
const ctrl = require('../controllers/collectionController');

router.use(auth());
router.get('/', ctrl.list);
router.post('/', collectionRules, ctrl.create);
router.patch('/:id', collectionRules, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
