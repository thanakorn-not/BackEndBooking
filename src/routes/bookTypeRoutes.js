const express = require('express');
const router = express.Router();
const bookTypeController = require('../controllers/bookTypeController');
const { authMiddleware, isAdmin } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, bookTypeController.getAllBookTypes);
router.get('/:id', authMiddleware, bookTypeController.getBookTypeById);
router.post('/', authMiddleware, isAdmin, bookTypeController.createBookType);
router.put('/:id', authMiddleware, isAdmin, bookTypeController.updateBookType);
router.delete('/:id', authMiddleware, isAdmin, bookTypeController.deleteBookType);

module.exports = router;