const router = require('express').Router();
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const { langRules, textRules } = require('../middleware/validate');
const ctrl = require('../controllers/recognitionController');

router.use(auth());
router.post('/', upload, langRules, ctrl.create);
router.get('/', ctrl.list);
router.get('/:id', ctrl.get);
router.patch('/:id', textRules, ctrl.updateText);
router.delete('/:id', ctrl.remove);
router.get('/:id/download', ctrl.download);
router.get('/:id/image', ctrl.previewImage);

module.exports = router;
