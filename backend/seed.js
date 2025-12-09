// seed.js
const bcrypt = require('bcryptjs');
const { sequelize, User, Store } = require('./models');

async function seed() {
  await sequelize.sync({ force: true });
  const adminPass = await bcrypt.hash('Admin@123', 8);
  const ownerPass = await bcrypt.hash('Owner@123', 8);
  const admin = await User.create({ name: 'Admin User', email: 'admin@example.com', passwordHash: adminPass, role: 'admin' });
  const owner = await User.create({ name: 'Store Owner', email: 'owner@example.com', passwordHash: ownerPass, role: 'store_owner' });
  const store = await Store.create({ name: 'Sample Store', email: 'store@example.com', address: '123 Street', ownerId: owner.id });
  console.log('seeded', { admin: admin.email, owner: owner.email, store: store.name });
  process.exit(0);
}
seed();