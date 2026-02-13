const express = require('express');
const router = express.Router();
const borrowingController = require('../controllers/borrowingController');
const { authMiddleware, isAdmin } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', borrowingController.getAllBorrowings);
router.get('/:id', borrowingController.getBorrowingById);
router.post('/', borrowingController.borrowBook);
router.put('/return', borrowingController.returnBook);
router.delete('/:id', borrowingController.deleteBorrowing);

module.exports = router;