import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, ChevronRight, MapPin, Fuel, Settings2, Users, 
  Calendar, Gauge, Palette, Check, Loader2, ShoppingCart, Key
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Calendar as CalendarComponent } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import { format, differenceInDays } from 'date-fns';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CarDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Rental state
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  useEffect(() => {
    fetchCar();
  }, [id]);

  const fetchCar = async () => {
    try {
      const response = await axios.get(`${API}/cars/${id}`);
      setCar(response.data);
    } catch (error) {
      console.error('Error fetching car:', error);
      toast.error('Car not found');
      navigate('/sales');
    } finally {
      setLoading(false);
    }
  };

  const handleRent = async () => {
    if (!user) {
      toast.error('Please login to rent a car');
      navigate('/login');
      return;
    }

    if (!startDate || !endDate) {
      toast.error('Please select rental dates');
      return;
    }

    setActionLoading(true);
    try {
      const response = await axios.post(`${API}/rentals`, {
        car_id: car.id,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      navigate('/checkout', { 
        state: { 
          type: 'rental', 
          data: response.data, 
          car 
        } 
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create rental');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!user) {
      toast.error('Please login to purchase');
      navigate('/login');
      return;
    }

    setActionLoading(true);
    try {
      const response = await axios.post(`${API}/purchases`, {
        car_id: car.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      navigate('/checkout', { 
        state: { 
          type: 'purchase', 
          data: response.data, 
          car 
        } 
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create purchase');
    } finally {
      setActionLoading(false);
    }
  };

  const rentalDays = startDate && endDate ? differenceInDays(endDate, startDate) : 0;
  const rentalTotal = rentalDays > 0 && car?.rental_price_per_day 
    ? rentalDays * car.rental_price_per_day 
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!car) return null;

  const defaultImage = 'https://images.unsplash.com/photo-1570374910698-6db3d787e6fb?w=800&h=600&fit=crop';
  const images = car.images?.length > 0 ? car.images : [defaultImage];

  return (
    <div className="min-h-screen bg-white" data-testid="car-detail-page">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-zinc-600 hover:text-zinc-900 mb-6 transition-colors"
          data-testid="back-btn"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to listings
        </button>

        <div className="grid lg:grid-cols-[1fr,400px] gap-8">
          {/* Left Column - Images & Details */}
          <div>
            {/* Image Gallery */}
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-100 mb-4">
              <img
                src={images[currentImageIndex]}
                alt={car.title}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = defaultImage; }}
              />
              
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentImageIndex(i => i === 0 ? images.length - 1 : i - 1)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                    data-testid="prev-image-btn"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setCurrentImageIndex(i => i === images.length - 1 ? 0 : i + 1)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center hover:bg-white transition-colors"
                    data-testid="next-image-btn"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute top-4 left-4 flex gap-2">
                {car.listing_type === 'both' ? (
                  <>
                    <Badge className="bg-white text-zinc-900">For Sale</Badge>
                    <Badge className="bg-white text-zinc-900">For Rent</Badge>
                  </>
                ) : (
                  <Badge className="bg-white text-zinc-900 capitalize">
                    For {car.listing_type}
                  </Badge>
                )}
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      idx === currentImageIndex ? 'border-orange-500' : 'border-transparent'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Car Info */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-zinc-900 mb-2">{car.title}</h1>
              <p className="text-lg text-zinc-600 mb-4">{car.brand} {car.model} • {car.year}</p>
              
              <div className="flex items-center gap-2 text-zinc-500">
                <MapPin className="w-4 h-4" />
                {car.location}
              </div>
            </div>

            {/* Specifications */}
            <div className="bg-zinc-50 rounded-2xl p-6 mb-8">
              <h2 className="font-semibold text-zinc-900 mb-4">Specifications</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Fuel className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Fuel Type</p>
                    <p className="font-medium text-zinc-900 capitalize">{car.fuel_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Settings2 className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Transmission</p>
                    <p className="font-medium text-zinc-900 capitalize">{car.transmission}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Seats</p>
                    <p className="font-medium text-zinc-900">{car.seats} passengers</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Gauge className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Mileage</p>
                    <p className="font-medium text-zinc-900">{car.mileage?.toLocaleString()} mi</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Palette className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Color</p>
                    <p className="font-medium text-zinc-900 capitalize">{car.color}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-zinc-600" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Year</p>
                    <p className="font-medium text-zinc-900">{car.year}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-8">
              <h2 className="font-semibold text-zinc-900 mb-4">Description</h2>
              <p className="text-zinc-600 leading-relaxed">{car.description}</p>
            </div>

            {/* Features */}
            {car.features?.length > 0 && (
              <div>
                <h2 className="font-semibold text-zinc-900 mb-4">Features</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {car.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-zinc-600">
                      <Check className="w-4 h-4 text-green-500" />
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:sticky lg:top-24 lg:h-fit">
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
              {/* Price */}
              <div className="mb-6">
                {car.listing_type !== 'rent' && (
                  <div className="mb-2">
                    <span className="text-sm text-zinc-500">Sale Price</span>
                    <p className="text-3xl font-bold text-zinc-900 font-mono">
                      ${car.price?.toLocaleString()}
                    </p>
                  </div>
                )}
                {car.rental_price_per_day && (
                  <div>
                    <span className="text-sm text-zinc-500">Rental Price</span>
                    <p className="text-xl font-semibold text-orange-500 font-mono">
                      ${car.rental_price_per_day}/day
                    </p>
                  </div>
                )}
              </div>

              {/* Rental Date Selection */}
              {(car.listing_type === 'rent' || car.listing_type === 'both') && car.rental_price_per_day && (
                <div className="mb-6">
                  <h3 className="font-medium text-zinc-900 mb-3">Select Rental Dates</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="justify-start text-left font-normal" data-testid="start-date-btn">
                          <Calendar className="w-4 h-4 mr-2" />
                          {startDate ? format(startDate, 'MMM d, yyyy') : 'Start Date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={startDate}
                          onSelect={setStartDate}
                          disabled={(date) => date < new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="justify-start text-left font-normal" data-testid="end-date-btn">
                          <Calendar className="w-4 h-4 mr-2" />
                          {endDate ? format(endDate, 'MMM d, yyyy') : 'End Date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={endDate}
                          onSelect={setEndDate}
                          disabled={(date) => date < (startDate || new Date())}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  {rentalDays > 0 && (
                    <div className="mt-4 p-4 bg-zinc-50 rounded-xl">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-zinc-600">${car.rental_price_per_day} × {rentalDays} days</span>
                        <span className="font-medium">${rentalTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-semibold pt-2 border-t border-zinc-200">
                        <span>Total</span>
                        <span className="text-orange-500">${rentalTotal.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                {(car.listing_type === 'rent' || car.listing_type === 'both') && car.rental_price_per_day && (
                  <Button
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-full py-6"
                    onClick={handleRent}
                    disabled={actionLoading || !startDate || !endDate}
                    data-testid="rent-now-btn"
                  >
                    {actionLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Key className="w-5 h-5 mr-2" />
                        Rent Now
                      </>
                    )}
                  </Button>
                )}
                
                {(car.listing_type === 'sale' || car.listing_type === 'both') && (
                  <Button
                    variant={car.listing_type === 'both' ? 'outline' : 'default'}
                    className={`w-full rounded-full py-6 ${
                      car.listing_type !== 'both' ? 'bg-orange-500 hover:bg-orange-600 text-white' : ''
                    }`}
                    onClick={handleBuy}
                    disabled={actionLoading}
                    data-testid="buy-now-btn"
                  >
                    {actionLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        Buy Now - ${car.price?.toLocaleString()}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
