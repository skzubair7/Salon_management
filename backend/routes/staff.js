const router = require('express').Router();
const Staff = require('../models/Staff');
const { protect, adminOnly } = require('../middleware/auth');

// GET all active staff (public)
router.get('/', async (req, res) => {
  try {
    const staff = await Staff.find({ isActive: true }).sort({ createdAt: 1 });
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all staff including inactive (admin only)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const staff = await Staff.find().sort({ createdAt: 1 });
    res.json({ success: true, staff });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST add new staff (admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { name, specialization, bio, rating, image } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name is required' });
    const staff = await Staff.create({
      name,
      specialization: specialization || '',
      bio: bio || '',
      rating: rating || 5,
      image: image || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
      isActive: true
    });
    res.status(201).json({ success: true, staff });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update staff (admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    res.json({ success: true, staff });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE remove staff permanently (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await Staff.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Staff member removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
