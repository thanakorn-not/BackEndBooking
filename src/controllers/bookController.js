const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const bookController = {
    getAllBooks: async (req, res) => {
        try {
            const books = await prisma.books.findMany({
                include: {
                    BookType: true,
                },
            });
            res.json(books);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getBookById: async (req, res) => {
        const { id } = req.params;
        try {
            const book = await prisma.books.findUnique({
                where: { book_id: parseInt(id) },
                include: {
                    BookType: true,
                },
            });
            if (book) {
                res.json(book);
            } else {
                res.status(404).json({ error: 'Book not found' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    createBook: async (req, res) => {
        const { title, author, status, book_type_id } = req.body;
        try {
            const newBook = await prisma.books.create({
                data: {
                    title,
                    author,
                    status,
                    book_type_id: parseInt(book_type_id),
                },
            });
            res.status(201).json(newBook);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    updateBook: async (req, res) => {
        const { id } = req.params;
        const { title, author, status, book_type_id } = req.body;
        try {
            const updatedBook = await prisma.books.update({
                where: { book_id: parseInt(id) },
                data: {
                    title,
                    author,
                    status,
                    book_type_id: parseInt(book_type_id),
                },
            });
            res.json(updatedBook);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    deleteBook: async (req, res) => {
        const { id } = req.params;
        try {
            await prisma.books.delete({
                where: { book_id: parseInt(id) },
            });
            res.json({ message: 'Book deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

module.exports = bookController;