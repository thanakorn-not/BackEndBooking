const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { authMiddleware, isAdmin } = require('../middleware/authMiddleware');

router.get('/', bookController.getAllBooks);
router.get('/:id', bookController.getBookById);
router.post('/', authMiddleware, isAdmin, bookController.createBook);
router.put('/:id', authMiddleware, isAdmin, bookController.updateBook);
router.delete('/:id', authMiddleware, isAdmin, bookController.deleteBook);

module.exports = router;