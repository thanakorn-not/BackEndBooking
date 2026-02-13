const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const memberRoutes = require('./src/routes/memberRoutes');
const bookRoutes = require('./src/routes/bookRoutes');
const borrowingRoutes = require('./src/routes/borrowingRoutes');

const bookTypeRoutes = require('./src/routes/bookTypeRoutes');
const authRoutes = require('./src/routes/authRoutes');

app.use('/api/members', memberRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrowings', borrowingRoutes);

app.use('/api/booktypes', bookTypeRoutes);
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.send('API is running');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});