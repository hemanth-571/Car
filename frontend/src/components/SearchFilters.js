import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const fuelTypes = ['petrol', 'diesel', 'electric', 'hybrid'];
const transmissions = ['automatic', 'manual'];
const currentYear = new Date().getFullYear();
const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

export const SearchFilters = ({ filters, onFilterChange, listingType }) => {
  const [brands, setBrands] = useState([]);
  const [localSearch, setLocalSearch] = useState(filters.search || '');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await axios.get(`${API}/cars/brands`);
      setBrands(response.data);
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onFilterChange({ ...filters, search: localSearch });
  };

  const clearFilters = () => {
    setLocalSearch('');
    onFilterChange({ listing_type: listingType });
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Brand */}
      <div>
        <Label className="text-sm font-medium text-zinc-700 mb-2 block">Brand</Label>
        <Select
          value={filters.brand || ''}
          onValueChange={(value) => onFilterChange({ ...filters, brand: value === 'all' ? '' : value })}
        >
          <SelectTrigger className="w-full" data-testid="filter-brand">
            <SelectValue placeholder="All Brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {brands.map((brand) => (
              <SelectItem key={brand} value={brand}>{brand}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Range */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-sm font-medium text-zinc-700 mb-2 block">Min Price</Label>
          <Input
            type="number"
            placeholder="Min"
            value={filters.min_price || ''}
            onChange={(e) => onFilterChange({ ...filters, min_price: e.target.value })}
            className="input-style"
            data-testid="filter-min-price"
          />
        </div>
        <div>
          <Label className="text-sm font-medium text-zinc-700 mb-2 block">Max Price</Label>
          <Input
            type="number"
            placeholder="Max"
            value={filters.max_price || ''}
            onChange={(e) => onFilterChange({ ...filters, max_price: e.target.value })}
            className="input-style"
            data-testid="filter-max-price"
          />
        </div>
      </div>

      {/* Year Range */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label className="text-sm font-medium text-zinc-700 mb-2 block">Min Year</Label>
          <Select
            value={filters.min_year?.toString() || ''}
            onValueChange={(value) => onFilterChange({ ...filters, min_year: value === 'any' ? '' : value })}
          >
            <SelectTrigger data-testid="filter-min-year">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm font-medium text-zinc-700 mb-2 block">Max Year</Label>
          <Select
            value={filters.max_year?.toString() || ''}
            onValueChange={(value) => onFilterChange({ ...filters, max_year: value === 'any' ? '' : value })}
          >
            <SelectTrigger data-testid="filter-max-year">
              <SelectValue placeholder="Any" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Fuel Type */}
      <div>
        <Label className="text-sm font-medium text-zinc-700 mb-2 block">Fuel Type</Label>
        <Select
          value={filters.fuel_type || ''}
          onValueChange={(value) => onFilterChange({ ...filters, fuel_type: value === 'all' ? '' : value })}
        >
          <SelectTrigger data-testid="filter-fuel-type">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {fuelTypes.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Transmission */}
      <div>
        <Label className="text-sm font-medium text-zinc-700 mb-2 block">Transmission</Label>
        <Select
          value={filters.transmission || ''}
          onValueChange={(value) => onFilterChange({ ...filters, transmission: value === 'all' ? '' : value })}
        >
          <SelectTrigger data-testid="filter-transmission">
            <SelectValue placeholder="All" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            {transmissions.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Clear Filters */}
      <Button 
        variant="outline" 
        className="w-full" 
        onClick={clearFilters}
        data-testid="clear-filters"
      >
        <X className="w-4 h-4 mr-2" />
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <form onSubmit={handleSearchSubmit} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <Input
            type="text"
            placeholder="Search by brand, model, or keyword..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="pl-12 h-12 rounded-full bg-zinc-50 border-zinc-200 focus:border-orange-500"
            data-testid="search-input"
          />
        </div>
        <Button type="submit" className="h-12 px-6 rounded-full bg-orange-500 hover:bg-orange-600" data-testid="search-btn">
          Search
        </Button>
        
        {/* Mobile Filters Toggle */}
        <Sheet open={showMobileFilters} onOpenChange={setShowMobileFilters}>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-12 px-4 rounded-full lg:hidden" data-testid="mobile-filters-toggle">
              <SlidersHorizontal className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <FilterContent />
            </div>
          </SheetContent>
        </Sheet>
      </form>

      {/* Desktop Filters */}
      <div className="hidden lg:block bg-zinc-50 rounded-2xl p-6">
        <h3 className="font-semibold text-zinc-900 mb-4">Filters</h3>
        <FilterContent />
      </div>
    </div>
  );
};
