const express = require('express');
const { Store, Rating, User } = require('../models');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Admin-only: create store or create user (we'll check role in frontend, but include simple check)
router.post('/create-store', authMiddleware, async (req, res) => {
  if(req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  const { name, email, address, ownerId } = req.body;
  const store = await Store.create({ name, email, address, ownerId });
  res.json(store);
});

router.get('/', authMiddleware, async (req, res) => {
  // List all stores with aggregate rating and user's submitted rating (if user logged)
  const stores = await Store.findAll({
    include: [
      { model: Rating, include: [{ model: User, attributes: ['id','name','email'] }] }
    ]
  });

  // compute overall and user's rating
  const result = stores.map(store => {
    const ratings = store.Ratings || [];
    const overall = ratings.length ? (ratings.reduce((s,r) => s + r.score, 0) / ratings.length).toFixed(2) : null;
    const userRatingObj = ratings.find(r => r.userId === req.user.id);
    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      overallRating: overall,
      userRating: userRatingObj ? userRatingObj.score : null,
      ratingsCount: ratings.length
    };
  });
  res.json(result);
});

// Submit or update rating for a store
router.post('/:storeId/rate', authMiddleware, async (req, res) => {
  const storeId = req.params.storeId;
  const userId = req.user.id;
  const { score, comment } = req.body;
  if(!(score >=1 && score <=5)) return res.status(400).json({ message:'Score 1-5' });

  // find existing rating
  const existing = await Rating.findOne({ where: { storeId, userId } });
  if(existing) {
    existing.score = score;
    existing.comment = comment;
    await existing.save();
    return res.json({ message: 'Rating updated', rating: existing });
  }
  const r = await Rating.create({ storeId, userId, score, comment });
  res.json({ message: 'Rating created', rating: r });
});

// For store owner: view ratings for their store(s)
router.get('/owner', authMiddleware, async (req,res) => {
  if(req.user.role !== 'store_owner') return res.status(403).json({ message: 'Owner only' });
  const stores = await Store.findAll({ where: { ownerId: req.user.id }, include: [{ model: Rating, include: [User] }]});
  const out = stores.map(s => {
    const avg = s.Ratings.length ? (s.Ratings.reduce((a,b)=>a+b.score,0)/s.Ratings.length).toFixed(2): null;
    return { store: s.name, avgRating: avg, ratings: s.Ratings.map(r => ({ user: r.User.name, score: r.score, comment: r.comment })) }
  });
  res.json(out);
});

module.exports = router;