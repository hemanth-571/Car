import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Scale, X, Car, Fuel, Settings2, Users, Gauge, Palette, Calendar, MapPin, Check } from 'lucide-react';
import { Button } from '../components/ui/button';

export const ComparePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [cars, setCars] = useState(location.state?.cars || []);

  const removeCar = (carId) => {
    setCars(cars.filter(c => c.id !== carId));
  };

  const defaultImage = 'https://images.unsplash.com/photo-1570374910698-6db3d787e6fb?w=400&h=300&fit=crop';

  const specs = [
    { key: 'brand', label: 'Brand', icon: Car },
    { key: 'model', label: 'Model', icon: Car },
    { key: 'year', label: 'Year', icon: Calendar },
    { key: 'price', label: 'Sale Price', icon: null, format: (v) => v ? `$${v.toLocaleString()}` : 'N/A' },
    { key: 'rental_price_per_day', label: 'Rental/Day', icon: null, format: (v) => v ? `$${v}` : 'N/A' },
    { key: 'fuel_type', label: 'Fuel Type', icon: Fuel },
    { key: 'transmission', label: 'Transmission', icon: Settings2 },
    { key: 'seats', label: 'Seats', icon: Users },
    { key: 'mileage', label: 'Mileage', icon: Gauge, format: (v) => v ? `${v.toLocaleString()} mi` : 'N/A' },
    { key: 'color', label: 'Color', icon: Palette },
    { key: 'location', label: 'Location', icon: MapPin },
  ];

  if (cars.length === 0) {
    return (
      <div className="min-h-screen bg-white" data-testid="compare-page-empty">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-20">
          <div className="text-center">
            <Scale className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-zinc-900 mb-2">No Cars to Compare</h1>
            <p className="text-zinc-600 mb-6">Select cars from the listings to compare them side by side</p>
            <Button 
              onClick={() => navigate('/sales')}
              className="bg-orange-500 hover:bg-orange-600 text-white rounded-full"
              data-testid="browse-cars-btn"
            >
              Browse Cars
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white" data-testid="compare-page">
      {/* Header */}
      <div className="bg-zinc-50 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 mb-2">Compare Cars</h1>
          <p className="text-zinc-600">Compare up to 4 cars side by side</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            {/* Car Images & Names */}
            <thead>
              <tr>
                <th className="w-48 p-4 text-left"></th>
                {cars.map((car) => (
                  <th key={car.id} className="p-4 text-center">
                    <div className="relative">
                      <button
                        onClick={() => removeCar(car.id)}
                        className="absolute -top-2 -right-2 w-8 h-8 bg-zinc-100 hover:bg-zinc-200 rounded-full flex items-center justify-center transition-colors z-10"
                        data-testid={`remove-compare-${car.id}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden bg-zinc-100 mb-4">
                        <img
                          src={car.images?.[0] || defaultImage}
                          alt={car.title}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = defaultImage; }}
                        />
                      </div>
                      <h3 className="font-semibold text-zinc-900">{car.title}</h3>
                      <p className="text-sm text-zinc-500">{car.brand} {car.model}</p>
                    </div>
                  </th>
                ))}
                {cars.length < 4 && (
                  <th className="p-4 text-center">
                    <div 
                      className="aspect-[4/3] rounded-xl border-2 border-dashed border-zinc-200 flex items-center justify-center cursor-pointer hover:border-zinc-300 transition-colors"
                      onClick={() => navigate('/sales')}
                    >
                      <div className="text-center">
                        <Car className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                        <p className="text-sm text-zinc-500">Add Car</p>
                      </div>
                    </div>
                  </th>
                )}
              </tr>
            </thead>

            {/* Specifications */}
            <tbody>
              {specs.map((spec, idx) => (
                <tr key={spec.key} className={idx % 2 === 0 ? 'bg-zinc-50' : ''}>
                  <td className="p-4 font-medium text-zinc-700 flex items-center gap-2">
                    {spec.icon && <spec.icon className="w-4 h-4 text-zinc-400" />}
                    {spec.label}
                  </td>
                  {cars.map((car) => (
                    <td key={car.id} className="p-4 text-center text-zinc-600 capitalize">
                      {spec.format ? spec.format(car[spec.key]) : car[spec.key] || 'N/A'}
                    </td>
                  ))}
                  {cars.length < 4 && <td className="p-4"></td>}
                </tr>
              ))}

              {/* Features */}
              <tr className="bg-zinc-50">
                <td className="p-4 font-medium text-zinc-700">Features</td>
                {cars.map((car) => (
                  <td key={car.id} className="p-4">
                    <ul className="space-y-1">
                      {car.features?.slice(0, 5).map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-1 text-sm text-zinc-600">
                          <Check className="w-3 h-3 text-green-500" />
                          {feature}
                        </li>
                      ))}
                      {(!car.features || car.features.length === 0) && (
                        <span className="text-zinc-400 text-sm">No features listed</span>
                      )}
                    </ul>
                  </td>
                ))}
                {cars.length < 4 && <td className="p-4"></td>}
              </tr>

              {/* Actions */}
              <tr>
                <td className="p-4"></td>
                {cars.map((car) => (
                  <td key={car.id} className="p-4 text-center">
                    <Button
                      onClick={() => navigate(`/cars/${car.id}`)}
                      className="bg-orange-500 hover:bg-orange-600 text-white rounded-full"
                      data-testid={`view-details-${car.id}`}
                    >
                      View Details
                    </Button>
                  </td>
                ))}
                {cars.length < 4 && <td className="p-4"></td>}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
