const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { SECRET } = require('../middleware/auth');

const router = express.Router();

// validation helpers (simple)
function validatePassword(p) {
  return typeof p === 'string' && p.length >= 8 && p.length <= 16 && /[A-Z]/.test(p) && /[^A-Za-z0-9]/.test(p);
}
function validateEmail(e) {
  return /\S+@\S+\.\S+/.test(e);
}

// signup (normal users)
router.post('/signup', async (req,res) => {
  const { name, email, password, address } = req.body;
  if(!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
  if(!validateEmail(email)) return res.status(400).json({ message:'Invalid email' });
  if(!validatePassword(password)) return res.status(400).json({ message:'Password rules: 8-16 chars, 1 uppercase, 1 special' });

  const existing = await User.findOne({ where: { email }});
  if(existing) return res.status(400).json({ message: 'Email exists' });

  const hash = await bcrypt.hash(password, 8);
  const user = await User.create({ name, email, passwordHash: hash, address, role: 'user' });
  return res.json({ message: 'Registered', userId: user.id });
});

// login
router.post('/login', async (req,res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email }});
  if(!user) return res.status(400).json({ message: 'Invalid creds' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if(!ok) return res.status(400).json({ message: 'Invalid creds' });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '12h' });
  return res.json({ token, role: user.role, name: user.name });
});

module.exports = router;