const express = require('express');
const router = express.Router();
const controller = require('../controllers/emprestimoController');

router.get('/', controller.getAll);
router.post('/', controller.create);
router.put('/:id', controller.returnBook);
router.delete('/:id', controller.delete);

module.exports = router;