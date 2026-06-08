import { Link } from 'react-router-dom';
import { MapPin, Fuel, Settings2, Users, Star, Plus, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export const CarCard = ({ car, onCompare, isInCompare, showCompareBtn = true }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1570374910698-6db3d787e6fb?w=400&h=300&fit=crop';
  
  return (
    <div className="card-hover group animate-fade-in" data-testid={`car-card-${car.id}`}>
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={car.images?.[0] || defaultImage}
          alt={car.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => { e.target.src = defaultImage; }}
        />
        {car.is_featured && (
          <Badge className="absolute top-3 left-3 bg-orange-500 text-white border-0">
            <Star className="w-3 h-3 mr-1" /> Featured
          </Badge>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          {car.listing_type === 'both' ? (
            <>
              <Badge variant="secondary" className="bg-white/90 text-zinc-900">Sale</Badge>
              <Badge variant="secondary" className="bg-white/90 text-zinc-900">Rent</Badge>
            </>
          ) : (
            <Badge variant="secondary" className="bg-white/90 text-zinc-900 capitalize">
              {car.listing_type}
            </Badge>
          )}
        </div>
        {showCompareBtn && (
          <button
            onClick={(e) => { e.preventDefault(); onCompare?.(car); }}
            className={`absolute bottom-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
              isInCompare 
                ? 'bg-orange-500 text-white' 
                : 'bg-white/90 text-zinc-600 hover:bg-orange-500 hover:text-white'
            }`}
            data-testid={`compare-btn-${car.id}`}
          >
            {isInCompare ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-semibold text-zinc-900 text-lg leading-tight group-hover:text-orange-500 transition-colors">
              {car.title}
            </h3>
            <p className="text-sm text-zinc-500 mt-0.5">{car.brand} {car.model} • {car.year}</p>
          </div>
        </div>

        {/* Specs */}
        <div className="flex flex-wrap gap-3 mb-4 text-xs text-zinc-500">
          <span className="flex items-center gap-1">
            <Fuel className="w-3.5 h-3.5" />
            {car.fuel_type}
          </span>
          <span className="flex items-center gap-1">
            <Settings2 className="w-3.5 h-3.5" />
            {car.transmission}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {car.seats} seats
          </span>
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 text-xs text-zinc-400 mb-4">
          <MapPin className="w-3.5 h-3.5" />
          {car.location}
        </div>

        {/* Price & CTA */}
        <div className="flex items-end justify-between pt-3 border-t border-zinc-100">
          <div>
            {car.listing_type !== 'rent' && (
              <p className="price-tag text-xl">${car.price?.toLocaleString()}</p>
            )}
            {car.rental_price_per_day && (
              <p className="text-sm text-zinc-500">
                ${car.rental_price_per_day}/day rental
              </p>
            )}
          </div>
          <Link to={`/cars/${car.id}`}>
            <Button 
              size="sm" 
              className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-full px-5"
              data-testid={`view-car-${car.id}`}
            >
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
