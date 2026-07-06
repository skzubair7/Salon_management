const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/staff', require('./routes/staff'));
app.use('/api/services', require('./routes/services'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/admin', require('./routes/admin'));

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/newstyle-salon';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected');
    await seedData();
  })
  .catch(err => console.error('❌ MongoDB Error:', err.message));

async function seedData() {
  try {
    const Staff = require('./models/Staff');
    const Service = require('./models/Service');
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');

    if (await Service.countDocuments() === 0) {
      await Service.insertMany([
        {
          name: 'Hair Cut',
          description: 'Professional haircut tailored to your style by expert stylists',
          price: 250,
          duration: 30,
          category: 'Hair',
          image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=500&q=80'
        },
        {
          name: 'Beard Grooming',
          description: 'Expert beard trim and shaping for a sharp, clean look',
          price: 180,
          duration: 25,
          category: 'Beard',
          image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=500&q=80'
        },
        {
          name: 'Shaving',
          description: 'Classic hot towel shave with premium razors and creams',
          price: 150,
          duration: 20,
          category: 'Shave',
          image: 'https://images.unsplash.com/photo-1593702288056-f173b1b34c19?w=500&q=80'
        },
        {
          name: 'Hair Colour',
          description: 'Full hair colouring with premium long-lasting products',
          price: 900,
          duration: 90,
          category: 'Colour',
          image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=500&q=80'
        }
      ]);
      console.log('✅ Services seeded with images');
    }

    if (await Staff.countDocuments() === 0) {
      await Staff.insertMany([
        {
          name: 'Gowrove Sharma',
          specialization: 'Hair Styling Expert',
          bio: '8 years experience in modern hair styling and cutting techniques',
          rating: 4.9,
          image: 'https://images.unsplash.com/photo-1618077360395-f3068be8e001?w=400&q=80'
        },
        {
          name: 'Suresh Kumar',
          specialization: 'Beard & Shave Master',
          bio: 'Master barber specializing in beard grooming and classic shaves',
          rating: 4.8,
          image: 'https://images.unsplash.com/photo-1581382575275-97901c2635b7?w=400&q=80'
        },
        {
          name: 'Arvin Mehta',
          specialization: 'Colour Specialist',
          bio: 'Expert in hair colouring, highlights and creative treatments',
          rating: 4.7,
          image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80'
        },
        {
          name: 'Ram Singh',
          specialization: 'All-Round Stylist',
          bio: 'Versatile professional skilled in every service we offer',
          rating: 4.8,
          image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80'
        }
      ]);
      console.log('✅ Staff seeded with photos');
    }

    if (await User.countDocuments({ role: 'admin' }) === 0) {
      const hashedPass = await bcrypt.hash('pass123', 12);
      await User.insertMany([
        { name: 'Admin User', email: 'admin@salon.com', password: hashedPass, role: 'admin', phone: '9876543210' },
        { name: 'Test User', email: 'user@salon.com', password: hashedPass, role: 'user', phone: '9876543211' }
      ]);
      console.log('✅ Admin & User seeded');
      console.log('📧 Admin: admin@salon.com | pass123');
      console.log('📧 User:  user@salon.com  | pass123');
    }
  } catch (e) {
    console.error('Seed error:', e.message);
  }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
