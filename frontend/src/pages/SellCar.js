import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronRight, ChevronLeft, Upload, X, Car, Loader2, 
  CheckCircle, Image as ImageIcon 
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 30 }, (_, i) => currentYear - i);

const carBrands = [
  'Acura', 'Audi', 'BMW', 'Chevrolet', 'Ford', 'Honda', 'Hyundai', 
  'Jeep', 'Kia', 'Lexus', 'Mazda', 'Mercedes-Benz', 'Nissan', 
  'Porsche', 'Subaru', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo', 'Other'
];

const fuelTypes = ['petrol', 'diesel', 'electric', 'hybrid'];
const transmissions = ['automatic', 'manual'];
const colors = ['black', 'white', 'silver', 'gray', 'red', 'blue', 'green', 'brown', 'other'];

export const SellCar = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const fileInputRef = useRef(null);
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    brand: '',
    model: '',
    year: '',
    expected_price: '',
    description: '',
    mileage: '',
    fuel_type: '',
    transmission: '',
    seats: '5',
    color: '',
    images: [],
    features: [],
    location: '',
    contact_phone: ''
  });

  const [featureInput, setFeatureInput] = useState('');

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    if (formData.images.length + files.length > 10) {
      toast.error('Maximum 10 images allowed');
      return;
    }

    setUploadingImage(true);
    
    try {
      for (const file of files) {
        const formDataUpload = new FormData();
        formDataUpload.append('file', file);
        
        const response = await axios.post(`${API}/upload`, formDataUpload, {
          headers: { 
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        });
        
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, response.data.url]
        }));
      }
      toast.success('Images uploaded');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const addFeature = () => {
    if (featureInput.trim() && !formData.features.includes(featureInput.trim())) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, featureInput.trim()]
      }));
      setFeatureInput('');
    }
  };

  const removeFeature = (index) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Please login to sell a car');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/sell-requests`, {
        ...formData,
        expected_price: parseFloat(formData.expected_price),
        mileage: parseInt(formData.mileage),
        year: parseInt(formData.year),
        seats: parseInt(formData.seats)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Your car has been submitted for review!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit');
    } finally {
      setLoading(false);
    }
  };

  const validateStep = (stepNum) => {
    switch (stepNum) {
      case 1:
        return formData.brand && formData.model && formData.year;
      case 2:
        return formData.title && formData.expected_price && formData.mileage && formData.fuel_type && formData.transmission && formData.color;
      case 3:
        return formData.description && formData.location && formData.contact_phone;
      default:
        return true;
    }
  };

  const steps = [
    { num: 1, title: 'Basic Info' },
    { num: 2, title: 'Details' },
    { num: 3, title: 'Description' },
    { num: 4, title: 'Images' }
  ];

  return (
    <div className="min-h-screen bg-zinc-50" data-testid="sell-car-page">
      {/* Header */}
      <div className="bg-white border-b border-zinc-100">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-bold text-zinc-900 mb-1">Sell Your Car</h1>
          <p className="text-zinc-600">List your car and reach thousands of buyers</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((s, idx) => (
            <div key={s.num} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                step >= s.num 
                  ? 'bg-orange-500 border-orange-500 text-white' 
                  : 'border-zinc-200 text-zinc-400'
              }`}>
                {step > s.num ? <CheckCircle className="w-5 h-5" /> : s.num}
              </div>
              <span className={`ml-2 text-sm font-medium hidden sm:block ${
                step >= s.num ? 'text-zinc-900' : 'text-zinc-400'
              }`}>
                {s.title}
              </span>
              {idx < steps.length - 1 && (
                <div className={`w-12 sm:w-24 h-0.5 mx-2 ${
                  step > s.num ? 'bg-orange-500' : 'bg-zinc-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Form Steps */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-zinc-100">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in" data-testid="sell-step-1">
              <div>
                <Label className="text-sm font-medium text-zinc-700">Brand *</Label>
                <Select
                  value={formData.brand}
                  onValueChange={(value) => setFormData({ ...formData, brand: value })}
                >
                  <SelectTrigger className="mt-1.5" data-testid="sell-brand">
                    <SelectValue placeholder="Select brand" />
                  </SelectTrigger>
                  <SelectContent>
                    {carBrands.map((brand) => (
                      <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium text-zinc-700">Model *</Label>
                <Input
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className="mt-1.5"
                  placeholder="e.g., Camry, Accord, Model 3"
                  data-testid="sell-model"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-zinc-700">Year *</Label>
                <Select
                  value={formData.year}
                  onValueChange={(value) => setFormData({ ...formData, year: value })}
                >
                  <SelectTrigger className="mt-1.5" data-testid="sell-year">
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Step 2: Details */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in" data-testid="sell-step-2">
              <div>
                <Label className="text-sm font-medium text-zinc-700">Listing Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="mt-1.5"
                  placeholder="e.g., 2022 Toyota Camry SE - Low Mileage"
                  data-testid="sell-title"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-zinc-700">Expected Price ($) *</Label>
                  <Input
                    type="number"
                    value={formData.expected_price}
                    onChange={(e) => setFormData({ ...formData, expected_price: e.target.value })}
                    className="mt-1.5"
                    placeholder="25000"
                    data-testid="sell-price"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium text-zinc-700">Mileage (miles) *</Label>
                  <Input
                    type="number"
                    value={formData.mileage}
                    onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
                    className="mt-1.5"
                    placeholder="45000"
                    data-testid="sell-mileage"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-zinc-700">Fuel Type *</Label>
                  <Select
                    value={formData.fuel_type}
                    onValueChange={(value) => setFormData({ ...formData, fuel_type: value })}
                  >
                    <SelectTrigger className="mt-1.5" data-testid="sell-fuel">
                      <SelectValue placeholder="Select fuel type" />
                    </SelectTrigger>
                    <SelectContent>
                      {fuelTypes.map((type) => (
                        <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium text-zinc-700">Transmission *</Label>
                  <Select
                    value={formData.transmission}
                    onValueChange={(value) => setFormData({ ...formData, transmission: value })}
                  >
                    <SelectTrigger className="mt-1.5" data-testid="sell-transmission">
                      <SelectValue placeholder="Select transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      {transmissions.map((type) => (
                        <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-zinc-700">Color *</Label>
                  <Select
                    value={formData.color}
                    onValueChange={(value) => setFormData({ ...formData, color: value })}
                  >
                    <SelectTrigger className="mt-1.5" data-testid="sell-color">
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent>
                      {colors.map((color) => (
                        <SelectItem key={color} value={color} className="capitalize">{color}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium text-zinc-700">Seats</Label>
                  <Input
                    type="number"
                    value={formData.seats}
                    onChange={(e) => setFormData({ ...formData, seats: e.target.value })}
                    className="mt-1.5"
                    placeholder="5"
                    min="1"
                    max="10"
                    data-testid="sell-seats"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Description */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in" data-testid="sell-step-3">
              <div>
                <Label className="text-sm font-medium text-zinc-700">Description *</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1.5 min-h-[150px]"
                  placeholder="Describe your car, its condition, history, and why it's a great choice..."
                  data-testid="sell-description"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-zinc-700">Location *</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="mt-1.5"
                  placeholder="e.g., Los Angeles, CA"
                  data-testid="sell-location"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-zinc-700">Contact Phone *</Label>
                <Input
                  type="tel"
                  value={formData.contact_phone}
                  onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  className="mt-1.5"
                  placeholder="+1 (555) 123-4567"
                  data-testid="sell-phone"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-zinc-700">Features (Optional)</Label>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="e.g., Sunroof, Leather seats"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                    data-testid="sell-feature-input"
                  />
                  <Button type="button" variant="outline" onClick={addFeature} data-testid="add-feature-btn">
                    Add
                  </Button>
                </div>
                {formData.features.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.features.map((feature, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-zinc-100 rounded-full text-sm">
                        {feature}
                        <button onClick={() => removeFeature(idx)} className="hover:text-red-500">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Images */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in" data-testid="sell-step-4">
              <div>
                <Label className="text-sm font-medium text-zinc-700 mb-2 block">Upload Images (up to 10)</Label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-zinc-200 rounded-xl p-8 text-center cursor-pointer hover:border-orange-500 transition-colors"
                >
                  {uploadingImage ? (
                    <Loader2 className="w-8 h-8 animate-spin text-orange-500 mx-auto" />
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                      <p className="text-zinc-600">Click to upload images</p>
                      <p className="text-sm text-zinc-400">PNG, JPG up to 10MB each</p>
                    </>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  data-testid="image-upload-input"
                />
              </div>

              {formData.images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden bg-zinc-100">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      {idx === 0 && (
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {formData.images.length === 0 && (
                <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-xl text-yellow-700">
                  <ImageIcon className="w-5 h-5" />
                  <p className="text-sm">Adding photos helps your car sell faster!</p>
                </div>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-zinc-100">
            {step > 1 ? (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                className="rounded-full"
                data-testid="sell-prev-btn"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!validateStep(step)}
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-full"
                data-testid="sell-next-btn"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-8"
                data-testid="sell-submit-btn"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Car className="w-5 h-5 mr-2" />
                    Submit Listing
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
