const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const borrowingController = {
    getAllBorrowings: async (req, res) => {
        try {
            const borrowings = await prisma.borrowing.findMany({
                include: {
                    Member: true,
                    Book: true,
                },
            });
            res.json(borrowings);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getBorrowingById: async (req, res) => {
        const { id } = req.params;
        try {
            const borrowing = await prisma.borrowing.findUnique({
                where: { borrow_id: parseInt(id) },
                include: {
                    Member: true,
                    Book: true,
                },
            });
            if (borrowing) {
                res.json(borrowing);
            } else {
                res.status(404).json({ error: 'Borrowing record not found' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    borrowBook: async (req, res) => {
        const { member_id, book_id } = req.body;
        const userId = member_id || req.user?.member_id;

        if (!userId) {
            return res.status(400).json({ error: 'Member ID is required' });
        }

        try {
            // Check if book status is 'available'
            const book = await prisma.books.findUnique({
                where: { book_id: parseInt(book_id) }
            });

            if (!book || book.status !== 'available') {
                return res.status(400).json({ error: 'Book is not available for borrowing' });
            }

            // Create borrowing record
            const newBorrowing = await prisma.borrowing.create({
                data: {
                    member_id: parseInt(userId),
                    book_id: parseInt(book_id),
                    // borrow_date defaults to now
                },
            });

            // Update book status
            await prisma.books.update({
                where: { book_id: parseInt(book_id) },
                data: { status: 'borrowed' }
            });

            res.status(201).json(newBorrowing);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    returnBook: async (req, res) => {
        const { borrow_id } = req.body;
        try {
            const borrowing = await prisma.borrowing.findUnique({
                where: { borrow_id: parseInt(borrow_id) }
            });

            if (!borrowing) return res.status(404).json({ error: 'Borrowing record not found' });

            // Only the borrower or an admin can return the book
            if (borrowing.member_id !== req.user.member_id && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'You are not authorized to return this book' });
            }

            if (borrowing.return_date) return res.status(400).json({ error: 'Book already returned' });

            // Update return date
            const updatedBorrowing = await prisma.borrowing.update({
                where: { borrow_id: parseInt(borrow_id) },
                data: {
                    return_date: new Date(),
                },
            });

            // Update book status to available
            await prisma.books.update({
                where: { book_id: borrowing.book_id },
                data: { status: 'available' }
            });

            res.json(updatedBorrowing);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    deleteBorrowing: async (req, res) => {
        const { id } = req.params;
        try {
            await prisma.borrowing.delete({
                where: { borrow_id: parseInt(id) },
            });
            res.json({ message: 'Borrowing record deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

module.exports = borrowingController;