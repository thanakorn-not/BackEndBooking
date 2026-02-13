const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authController = {
    login: async (req, res) => {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        try {
            const member = await prisma.member.findUnique({
                where: { username },
            });

            if (!member) {
                return res.status(401).json({ error: 'Invalid username or password' });
            }

            const isPasswordValid = await bcrypt.compare(password, member.password);

            if (!isPasswordValid) {
                return res.status(401).json({ error: 'Invalid username or password' });
            }

            // Generate JWT
            const token = jwt.sign(
                { member_id: member.member_id, username: member.username, role: member.role },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            res.json({ token, member: { id: member.member_id, username: member.username, role: member.role } });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    register: async (req, res) => {
        const { username, password, full_name, role } = req.body;

        if (!username || !password || !full_name) {
            return res.status(400).json({ error: 'Username, password, and full name are required' });
        }

        try {
            const existingMember = await prisma.member.findUnique({
                where: { username },
            });

            if (existingMember) {
                return res.status(400).json({ error: 'Username already exists' });
            }

            // Only allow creating admin if requester is admin (optional: depends on policy)
            // For now, let's just default to user unless we have a secret or admin is doing it.
            // If we don't have a token yet (first admin), we might need another way.
            // Let's assume for now anyone can register as user, and admin role is restricted.
            let assignedRole = 'user';
            if (role === 'admin') {
                // Check if requester is admin - this would require authMiddleware on register
                // But register is usually public. 
                // Alternatively, we could allow it if there are NO admins yet.
                const adminCount = await prisma.member.count({ where: { role: 'admin' } });
                if (adminCount === 0) {
                    assignedRole = 'admin';
                } else {
                    // Requires auth check if not the first admin
                    // But since register is public, we just force 'user' for public registration.
                    assignedRole = 'user';
                }
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const newMember = await prisma.member.create({
                data: {
                    username,
                    password: hashedPassword,
                    full_name,
                    role: assignedRole,
                },
            });
            res.status(201).json({
                message: "User registered successfully",
                member: { id: newMember.member_id, username: newMember.username, role: newMember.role }
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = authController;