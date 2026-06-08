import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Car, Key, DollarSign, Shield, ArrowRight, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { CarCard } from '../components/CarCard';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Home = () => {
  const navigate = useNavigate();
  const [featuredCars, setFeaturedCars] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [compareCars, setCompareCars] = useState([]);

  useEffect(() => {
    fetchFeaturedCars();
  }, []);

  const fetchFeaturedCars = async () => {
    try {
      const response = await axios.get(`${API}/cars?limit=6`);
      setFeaturedCars(response.data);
    } catch (error) {
      console.error('Error fetching cars:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/sales?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleCompare = (car) => {
    if (compareCars.find(c => c.id === car.id)) {
      setCompareCars(compareCars.filter(c => c.id !== car.id));
    } else if (compareCars.length < 4) {
      setCompareCars([...compareCars, car]);
    }
  };

  const features = [
    {
      icon: Car,
      title: 'Wide Selection',
      description: 'Browse thousands of cars from trusted sellers and rental agencies.'
    },
    {
      icon: Key,
      title: 'Easy Booking',
      description: 'Rent or buy with just a few clicks. Hassle-free process guaranteed.'
    },
    {
      icon: DollarSign,
      title: 'Best Prices',
      description: 'Competitive pricing with no hidden fees. What you see is what you pay.'
    },
    {
      icon: Shield,
      title: 'Secure Payments',
      description: 'PayPal protected transactions for your peace of mind.'
    }
  ];

  return (
    <div className="min-h-screen bg-white" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-zinc-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <span className="inline-block px-4 py-1.5 bg-orange-100 text-orange-600 rounded-full text-sm font-medium mb-6">
                Find Your Perfect Ride
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-zinc-900 leading-tight mb-6">
                Rent or Buy
                <br />
                <span className="text-orange-500">Your Dream Car</span>
              </h1>
              <p className="text-lg text-zinc-600 mb-8 max-w-lg">
                Discover a wide range of vehicles for rent or purchase. From daily rentals to your next family car, we've got you covered.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="flex gap-3 max-w-lg">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <Input
                    type="text"
                    placeholder="Search brand, model, or type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 h-14 rounded-full bg-white border-zinc-200 shadow-sm"
                    data-testid="hero-search-input"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="h-14 px-8 rounded-full bg-orange-500 hover:bg-orange-600"
                  data-testid="hero-search-btn"
                >
                  Search
                </Button>
              </form>

              {/* Quick Links */}
              <div className="flex flex-wrap gap-4 mt-8">
                <Link to="/rentals">
                  <Button variant="outline" className="rounded-full" data-testid="hero-rent-btn">
                    Rent a Car <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <Link to="/sales">
                  <Button variant="outline" className="rounded-full" data-testid="hero-buy-btn">
                    Buy a Car <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
                <Link to="/sell">
                  <Button variant="outline" className="rounded-full" data-testid="hero-sell-btn">
                    Sell Your Car <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative animate-slide-up delay-200">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1570374910698-6db3d787e6fb?w=800&h=600&fit=crop"
                  alt="Luxury Car"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-4 shadow-xl animate-fade-in delay-400">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Car className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-zinc-900">500+</p>
                    <p className="text-sm text-zinc-500">Cars Available</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deployment Notice */}
      <section className="bg-amber-50 border-y border-amber-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-4">
          <div className="flex items-start gap-3">
            <div className="text-amber-600 text-lg">ℹ️</div>
            <div>
              <h3 className="font-semibold text-amber-900">
                Demonstration Environment
              </h3>
              <p className="text-sm text-amber-800 mt-1">
                This deployment currently hosts the frontend application only.
                Features that depend on backend services—including user
                authentication, data retrieval, vehicle management, bookings,
                and other server-side operations—may be unavailable or may not
                function as expected. The interface is provided for
                demonstration and evaluation purposes.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-zinc-900 mb-4">
              Why Choose AutoMotive?
            </h2>
            <p className="text-zinc-600 max-w-2xl mx-auto">
              We make car rental and purchase simple, secure, and affordable.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className="text-center p-6 rounded-2xl hover:bg-zinc-50 transition-colors animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="w-14 h-14 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-7 h-7 text-orange-500" />
                </div>
                <h3 className="font-semibold text-zinc-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-zinc-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars Section */}
      <section className="py-20 lg:py-28 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-zinc-900 mb-2">
                Featured Cars
              </h2>
              <p className="text-zinc-600">
                Explore our hand-picked selection of quality vehicles
              </p>
            </div>
            <Link to="/sales">
              <Button variant="outline" className="rounded-full hidden sm:flex" data-testid="view-all-cars-btn">
                View All <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          {featuredCars.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCars.map((car) => (
                <CarCard
                  key={car.id}
                  car={car}
                  onCompare={handleCompare}
                  isInCompare={compareCars.some(c => c.id === car.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl">
              <Car className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
              <p className="text-zinc-500">No cars available yet. Check back soon!</p>
            </div>
          )}

          {/* Compare Bar */}
          {compareCars.length > 0 && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-4 z-50 animate-slide-up">
              <span className="text-sm">
                {compareCars.length} car{compareCars.length > 1 ? 's' : ''} selected
              </span>
              <Button 
                size="sm" 
                className="bg-orange-500 hover:bg-orange-600 rounded-full"
                onClick={() => navigate('/compare', { state: { cars: compareCars } })}
                data-testid="compare-now-btn"
              >
                Compare Now
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                className="text-zinc-400 hover:text-white"
                onClick={() => setCompareCars([])}
              >
                Clear
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="bg-zinc-900 rounded-3xl p-8 lg:p-16 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to Sell Your Car?
            </h2>
            <p className="text-zinc-400 mb-8 max-w-lg mx-auto">
              List your car for free and reach thousands of potential buyers. Quick, easy, and secure.
            </p>
            <Link to="/sell">
              <Button 
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8 py-6 text-lg"
                data-testid="cta-sell-btn"
              >
                Start Selling Now <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
