const express = require('express');
const cors = require('cors');
const { sequelize, User, Store, Rating } = require('./models');
const authRoutes = require('../backend/routes/auth');
const storeRoutes = require('../backend/routes/stores');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/stores', storeRoutes);

const PORT = process.env.PORT || 5000;
async function start() {
  await sequelize.sync({ alter: true }); // sync DB
  console.log('DB synced');
  app.listen(PORT, () => console.log('Server running on', PORT));
}
start();