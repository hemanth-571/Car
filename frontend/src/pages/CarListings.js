import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Car, Loader2 } from 'lucide-react';
import { CarCard } from '../components/CarCard';
import { SearchFilters } from '../components/SearchFilters';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CarListings = ({ listingType }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compareCars, setCompareCars] = useState([]);

  const [filters, setFilters] = useState({
    listing_type: listingType,
    search: searchParams.get('search') || '',
    brand: searchParams.get('brand') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    min_year: searchParams.get('min_year') || '',
    max_year: searchParams.get('max_year') || '',
    fuel_type: searchParams.get('fuel_type') || '',
    transmission: searchParams.get('transmission') || '',
  });

  useEffect(() => {
    fetchCars();
  }, [filters]);

  useEffect(() => {
    setFilters(prev => ({ ...prev, listing_type: listingType }));
  }, [listingType]);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`${API}/cars?${params.toString()}`);
      setCars(response.data);
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && key !== 'listing_type') params.set(key, value);
    });
    setSearchParams(params);
  };

  const handleCompare = (car) => {
    if (compareCars.find(c => c.id === car.id)) {
      setCompareCars(compareCars.filter(c => c.id !== car.id));
    } else if (compareCars.length < 4) {
      setCompareCars([...compareCars, car]);
    }
  };

  const title = listingType === 'rent' ? 'Cars for Rent' : 'Cars for Sale';
  const subtitle = listingType === 'rent' 
    ? 'Find the perfect rental car for your next trip'
    : 'Browse our selection of quality vehicles for sale';

  return (
    <div className="min-h-screen bg-white" data-testid={`${listingType}-listings-page`}>
      {/* Header */}
      <div className="bg-zinc-50 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 mb-2">{title}</h1>
          <p className="text-zinc-600">{subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        <div className="grid lg:grid-cols-[300px,1fr] gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <SearchFilters 
              filters={filters}
              onFilterChange={handleFilterChange}
              listingType={listingType}
            />
          </aside>

          {/* Car Grid */}
          <main>
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
              </div>
            ) : cars.length > 0 ? (
              <>
                <p className="text-sm text-zinc-500 mb-6">{cars.length} cars found</p>
                <div className="grid md:grid-cols-2 gap-6">
                  {cars.map((car) => (
                    <CarCard
                      key={car.id}
                      car={car}
                      onCompare={handleCompare}
                      isInCompare={compareCars.some(c => c.id === car.id)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-20 bg-zinc-50 rounded-2xl">
                <Car className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">No cars found</h3>
                <p className="text-zinc-500">Try adjusting your filters or search criteria</p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Compare Bar */}
      {compareCars.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-900 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-4 z-50 animate-slide-up">
          <span className="text-sm">
            {compareCars.length} car{compareCars.length > 1 ? 's' : ''} selected
          </span>
          <button 
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors"
            onClick={() => navigate('/compare', { state: { cars: compareCars } })}
            data-testid="compare-now-floating-btn"
          >
            Compare Now
          </button>
          <button 
            className="text-zinc-400 hover:text-white text-sm"
            onClick={() => setCompareCars([])}
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};
