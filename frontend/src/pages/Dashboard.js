import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Car, Key, ShoppingCart, Plus, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Dashboard = () => {
  const { user, token } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [sellRequests, setSellRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cars, setCars] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rentalsRes, purchasesRes, sellRequestsRes] = await Promise.all([
        axios.get(`${API}/rentals`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/purchases`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/sell-requests`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      setRentals(rentalsRes.data);
      setPurchases(purchasesRes.data);
      setSellRequests(sellRequestsRes.data);

      // Fetch car details for rentals and purchases
      const carIds = [
        ...rentalsRes.data.map(r => r.car_id),
        ...purchasesRes.data.map(p => p.car_id)
      ];
      
      const uniqueCarIds = [...new Set(carIds)];
      const carDetails = {};
      
      await Promise.all(
        uniqueCarIds.map(async (id) => {
          try {
            const res = await axios.get(`${API}/cars/${id}`);
            carDetails[id] = res.data;
          } catch (e) {
            carDetails[id] = null;
          }
        })
      );
      
      setCars(carDetails);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: { class: 'bg-yellow-100 text-yellow-700', icon: Clock },
      confirmed: { class: 'bg-green-100 text-green-700', icon: CheckCircle },
      completed: { class: 'bg-green-100 text-green-700', icon: CheckCircle },
      approved: { class: 'bg-green-100 text-green-700', icon: CheckCircle },
      rejected: { class: 'bg-red-100 text-red-700', icon: XCircle },
      paid: { class: 'bg-green-100 text-green-700', icon: CheckCircle }
    };
    
    const variant = variants[status] || variants.pending;
    const Icon = variant.icon;
    
    return (
      <Badge className={`${variant.class} border-0`}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50" data-testid="dashboard-page">
      {/* Header */}
      <div className="bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
          <h1 className="text-2xl font-bold text-zinc-900 mb-1">Dashboard</h1>
          <p className="text-zinc-600">Welcome back, {user?.name}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <Key className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{rentals.length}</p>
            <p className="text-sm text-zinc-500">My Rentals</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
              <ShoppingCart className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{purchases.length}</p>
            <p className="text-sm text-zinc-500">My Purchases</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
              <Car className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{sellRequests.length}</p>
            <p className="text-sm text-zinc-500">Cars Listed</p>
          </div>
          <Link to="/sell" className="bg-orange-500 hover:bg-orange-600 rounded-xl p-5 text-white transition-colors">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mb-3">
              <Plus className="w-5 h-5" />
            </div>
            <p className="font-semibold">Sell Your Car</p>
            <p className="text-sm text-orange-100">List a car for sale</p>
          </Link>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="rentals" className="bg-white rounded-xl border border-zinc-100">
          <TabsList className="w-full border-b border-zinc-100 p-1 bg-zinc-50 rounded-t-xl rounded-b-none h-auto">
            <TabsTrigger value="rentals" className="flex-1 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg">
              My Rentals
            </TabsTrigger>
            <TabsTrigger value="purchases" className="flex-1 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg">
              My Purchases
            </TabsTrigger>
            <TabsTrigger value="listings" className="flex-1 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg">
              My Listings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="rentals" className="p-6" data-testid="rentals-tab">
            {rentals.length > 0 ? (
              <div className="space-y-4">
                {rentals.map((rental) => {
                  const car = cars[rental.car_id];
                  return (
                    <div key={rental.id} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl">
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-zinc-200 flex-shrink-0">
                        {car?.images?.[0] && (
                          <img src={car.images[0]} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-zinc-900 truncate">{car?.title || 'Car'}</h4>
                        <p className="text-sm text-zinc-500">
                          {new Date(rental.start_date).toLocaleDateString()} - {new Date(rental.end_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold text-zinc-900">${rental.total_price}</p>
                        {getStatusBadge(rental.status)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Key className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                <p className="text-zinc-500">No rentals yet</p>
                <Link to="/rentals">
                  <Button className="mt-4 bg-orange-500 hover:bg-orange-600 rounded-full">
                    Browse Rentals
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>

          <TabsContent value="purchases" className="p-6" data-testid="purchases-tab">
            {purchases.length > 0 ? (
              <div className="space-y-4">
                {purchases.map((purchase) => {
                  const car = cars[purchase.car_id];
                  return (
                    <div key={purchase.id} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl">
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-zinc-200 flex-shrink-0">
                        {car?.images?.[0] && (
                          <img src={car.images[0]} alt="" className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-zinc-900 truncate">{car?.title || 'Car'}</h4>
                        <p className="text-sm text-zinc-500">
                          {new Date(purchase.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold text-zinc-900">${purchase.price?.toLocaleString()}</p>
                        {getStatusBadge(purchase.status)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <ShoppingCart className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                <p className="text-zinc-500">No purchases yet</p>
                <Link to="/sales">
                  <Button className="mt-4 bg-orange-500 hover:bg-orange-600 rounded-full">
                    Browse Cars for Sale
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>

          <TabsContent value="listings" className="p-6" data-testid="listings-tab">
            {sellRequests.length > 0 ? (
              <div className="space-y-4">
                {sellRequests.map((request) => (
                  <div key={request.id} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-zinc-200 flex-shrink-0">
                      {request.images?.[0] && (
                        <img src={request.images[0]} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-zinc-900 truncate">{request.title}</h4>
                      <p className="text-sm text-zinc-500">
                        {request.brand} {request.model} • {request.year}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold text-zinc-900">${request.expected_price?.toLocaleString()}</p>
                      {getStatusBadge(request.status)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Car className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                <p className="text-zinc-500">No cars listed for sale</p>
                <Link to="/sell">
                  <Button className="mt-4 bg-orange-500 hover:bg-orange-600 rounded-full">
                    Sell Your Car
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
