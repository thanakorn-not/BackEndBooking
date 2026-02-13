const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const bookTypeController = {
    getAllBookTypes: async (req, res) => {
        try {
            const bookTypes = await prisma.bookType.findMany();
            res.json(bookTypes);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getBookTypeById: async (req, res) => {
        const { id } = req.params;
        try {
            const bookType = await prisma.bookType.findUnique({
                where: { book_type_id: parseInt(id) },
            });
            if (bookType) {
                res.json(bookType);
            } else {
                res.status(404).json({ error: 'Book type not found' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    createBookType: async (req, res) => {
        const { book_type_name } = req.body;
        try {
            const newBookType = await prisma.bookType.create({
                data: {
                    book_type_name,
                },
            });
            res.status(201).json(newBookType);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    updateBookType: async (req, res) => {
        const { id } = req.params;
        const { book_type_name } = req.body;
        try {
            const updatedBookType = await prisma.bookType.update({
                where: { book_type_id: parseInt(id) },
                data: {
                    book_type_name,
                },
            });
            res.json(updatedBookType);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    deleteBookType: async (req, res) => {
        const { id } = req.params;
        try {
            await prisma.bookType.delete({
                where: { book_type_id: parseInt(id) },
            });
            res.json({ message: 'Book type deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

module.exports = bookTypeController;