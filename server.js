const express = require('express');
const sequelize = require('./config/database');
const escrowRoutes = require('./routes/escrowRoutes');
const errorHandler = require('./middleware/errorHandler');
const app = express();

app.use(express.json());
app.use('/escrow', escrowRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await sequelize.authenticate();

        console.log('Database connected successfully');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Unable to connect to database:', error);
    }
};
startServer();