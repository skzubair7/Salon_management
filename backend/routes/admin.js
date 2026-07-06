const router = require('express').Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const Staff = require('../models/Staff');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/analytics', protect, adminOnly, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const totalBookings = await Booking.countDocuments();
    const todayBookings = await Booking.countDocuments({ date: today });
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalStaff = await Staff.countDocuments({ isActive: true });
    const pendingBookings = await Booking.countDocuments({ status: 'pending' });
    const revenueData = await Booking.aggregate([
      { $match: { status: { $in: ['approved', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      success: true,
      stats: { totalBookings, todayBookings, totalUsers, totalStaff, pendingBookings, totalRevenue: revenueData[0]?.total || 0 }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
