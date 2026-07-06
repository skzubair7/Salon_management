import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../api/axios';
import Hero from '../../components/Hero/Hero';
import ServicesGrid from '../../components/Services/Services';
import BookingFlow from '../../components/BookingFlow/BookingFlow';
import Footer from '../../components/Footer/Footer';
import toast from 'react-hot-toast';

export default function Home() {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeService, setActiveService] = useState(null);

  useEffect(() => {
    api.get('/services')
      .then(res => setServices(res.data.services || []))
      .catch(() => toast.error('Could not load services.'))
      .finally(() => setLoading(false));
  }, []);

  const handleBook = (serviceId) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to book an appointment.');
      navigate('/login');
      return;
    }
    const svc = services.find(s => s._id === serviceId);
    setActiveService(svc);
  };

  const scrollToServices = () =>
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div>
      <Hero onExplore={scrollToServices} />
      <ServicesGrid services={services} loading={loading} onBook={handleBook} />
      <Footer />
      {activeService && (
        <BookingFlow
          service={activeService}
          onClose={() => setActiveService(null)}
          onDone={() => { setActiveService(null); navigate('/my-bookings'); }}
        />
      )}
    </div>
  );
}
