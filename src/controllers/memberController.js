const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');

const memberController = {
    getAllMembers: async (req, res) => {
        try {
            const members = await prisma.member.findMany();
            res.json(members);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getMemberById: async (req, res) => {
        const { id } = req.params;
        try {
            const member = await prisma.member.findUnique({
                where: { member_id: parseInt(id) },
                include: {
                    Borrowing: true
                }
            });
            if (member) {
                res.json(member);
            } else {
                res.status(404).json({ error: 'Member not found' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    createMember: async (req, res) => {
        const { username, password, full_name, role } = req.body;
        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const newMember = await prisma.member.create({
                data: {
                    username,
                    password: hashedPassword,
                    full_name,
                    role: role || 'user',
                },
            });
            res.status(201).json(newMember);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    updateMember: async (req, res) => {
        const { id } = req.params;
        const { username, password, full_name, role } = req.body;
        try {
            let dataToUpdate = {
                username,
                full_name,
                role,
            };
            if (password) {
                dataToUpdate.password = await bcrypt.hash(password, 10);
            }
            const updatedMember = await prisma.member.update({
                where: { member_id: parseInt(id) },
                data: dataToUpdate,
            });
            res.json(updatedMember);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    deleteMember: async (req, res) => {
        const { id } = req.params;
        try {
            await prisma.member.delete({
                where: { member_id: parseInt(id) },
            });
            res.json({ message: 'Member deleted successfully' });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },
};

module.exports = memberController;