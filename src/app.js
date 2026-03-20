require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');

const { sequelize } = require('./models');
const eventRoutes = require('./routes/eventRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

const swaggerDocument = yaml.load(
  fs.readFileSync(path.join(__dirname, '../swagger.yaml'), 'utf8')
);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/events', eventRoutes);
app.use('/', bookingRoutes);

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const start = async () => {
  await sequelize.authenticate();
  await sequelize.sync({ alter: false });
  console.log('Database connected');
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
