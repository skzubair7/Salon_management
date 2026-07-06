const router = require('express').Router();
const Booking = require('../models/Booking');
const Staff = require('../models/Staff');
const Service = require('../models/Service');
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/auth');

// GET available slots
router.get('/available-slots', async (req, res) => {
  try {
    const { staffId, date, serviceId } = req.query;
    if (!staffId || !date) return res.status(400).json({ success: false, message: 'staffId and date required' });

    const service = serviceId ? await Service.findById(serviceId) : null;
    const duration = service ? service.duration : 60;
    const existingBookings = await Booking.find({ staffId, date, status: { $in: ['pending', 'approved'] } });

    const allSlots = [];
    for (let h = 9; h < 19; h++) {
      for (let m = 0; m < 60; m += 30) {
        const startHH = h.toString().padStart(2, '0');
        const startMM = m.toString().padStart(2, '0');
        const startMinutes = h * 60 + m;
        const endMinutes = startMinutes + duration;
        if (endMinutes > 19 * 60) break;
        const endH = Math.floor(endMinutes / 60);
        const endM = endMinutes % 60;
        const endTime = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
        const startTime = `${startHH}:${startMM}`;
        const isBooked = existingBookings.some(b => !(endTime <= b.startTime || startTime >= b.endTime));
        allSlots.push({ startTime, endTime, isAvailable: !isBooked });
      }
    }
    res.json({ success: true, slots: allSlots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create booking — staffId optional when no staff exist
router.post('/', protect, async (req, res) => {
  try {
    const { staffId, serviceId, date, startTime, paymentType } = req.body;
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    const [h, m] = startTime.split(':').map(Number);
    const endMinutes = h * 60 + m + service.duration;
    const endTime = `${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`;

    let staff = null;
    let staffName = 'Admin';

    if (staffId) {
      staff = await Staff.findById(staffId);
      if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
      staffName = staff.name;

      // Double booking check only when staff selected
      const conflict = await Booking.findOne({
        staffId, date, status: { $in: ['pending', 'approved'] },
        $or: [{ startTime: { $lt: endTime }, endTime: { $gt: startTime } }]
      });
      if (conflict) return res.status(409).json({ success: false, message: `${staff.name} is already booked at this time. Please choose another slot.` });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      staffId: staffId || null,
      serviceId,
      serviceName: service.name,
      staffName,
      customerName: req.user.name,
      customerEmail: req.user.email,
      customerPhone: req.user.phone || '',
      date, startTime, endTime,
      duration: service.duration,
      amount: service.price,
      paymentType: paymentType || 'cash'
    });

    await Notification.create({
      bookingId: booking._id,
      title: 'New Booking',
      message: `${req.user.name} booked ${service.name}${staff ? ' with ' + staff.name : ''} on ${date} at ${startTime}`
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET my bookings
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all bookings (admin)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update booking status (admin)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status, rejectionReason: rejectionReason || '' }, { new: true });
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE cancel booking
router.delete('/:id', protect, async (req, res) => {
  try {
    await Booking.findByIdAndUpdate(req.params.id, { status: 'cancelled' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
