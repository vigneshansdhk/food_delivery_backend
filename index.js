const express = require('express');
const morgan = require('morgan');
require('dotenv').config();
const sequelize = require('./src/config/database');

// require('./src/models/association');
const app = express();
const routes = require('./src/routes/router');

app.use(express.json());
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
require("./src/models/association");

app.get('/health', (req, res) => {
    res.json({ success: true, message: 'Food Delivery API is running' });
});

// routes
 app.use('/api', routes);

const PORT = process.env.PORT || 4000;

const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log('MySQL database connected successfully');

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
            console.log(`Health check: http://localhost:${PORT}/health`);
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

startServer();