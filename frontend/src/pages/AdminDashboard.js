import { useState, useEffect } from 'react';
import { 
  Car, Users, Key, ShoppingCart, FileText, Loader2, 
  CheckCircle, XCircle, Star, StarOff, Eye
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AdminDashboard = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [sellRequests, setSellRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, requestsRes, usersRes, carsRes] = await Promise.all([
        axios.get(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/admin/sell-requests`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/cars?limit=100`)
      ]);
      
      setStats(statsRes.data);
      setSellRequests(requestsRes.data);
      setUsers(usersRes.data);
      setCars(carsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequest = async (requestId) => {
    setActionLoading(requestId);
    try {
      await axios.put(`${API}/admin/sell-requests/${requestId}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Request approved and car listed');
      fetchData();
    } catch (error) {
      toast.error('Failed to approve request');
    } finally {
      setActionLoading('');
    }
  };

  const handleRejectRequest = async (requestId) => {
    setActionLoading(requestId);
    try {
      await axios.put(`${API}/admin/sell-requests/${requestId}/reject`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Request rejected');
      fetchData();
    } catch (error) {
      toast.error('Failed to reject request');
    } finally {
      setActionLoading('');
    }
  };

  const handleToggleFeatured = async (carId) => {
    setActionLoading(carId);
    try {
      const response = await axios.put(`${API}/admin/cars/${carId}/feature`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(response.data.is_featured ? 'Car featured' : 'Car unfeatured');
      fetchData();
    } catch (error) {
      toast.error('Failed to update featured status');
    } finally {
      setActionLoading('');
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    setActionLoading(userId);
    try {
      await axios.put(`${API}/admin/users/${userId}/role?role=${newRole}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`User role updated to ${newRole}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update user role');
    } finally {
      setActionLoading('');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50" data-testid="admin-dashboard">
      {/* Header */}
      <div className="bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
          <h1 className="text-2xl font-bold text-zinc-900 mb-1">Admin Dashboard</h1>
          <p className="text-zinc-600">Manage your platform</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <Car className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{stats?.total_cars || 0}</p>
            <p className="text-sm text-zinc-500">Total Cars</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{stats?.total_users || 0}</p>
            <p className="text-sm text-zinc-500">Total Users</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
              <Key className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{stats?.total_rentals || 0}</p>
            <p className="text-sm text-zinc-500">Total Rentals</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
              <ShoppingCart className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{stats?.total_purchases || 0}</p>
            <p className="text-sm text-zinc-500">Total Purchases</p>
          </div>
          <div className="bg-white rounded-xl p-5 border border-zinc-100">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mb-3">
              <FileText className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-2xl font-bold text-zinc-900">{stats?.pending_sell_requests || 0}</p>
            <p className="text-sm text-zinc-500">Pending Requests</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="requests" className="bg-white rounded-xl border border-zinc-100">
          <TabsList className="w-full border-b border-zinc-100 p-1 bg-zinc-50 rounded-t-xl rounded-b-none h-auto">
            <TabsTrigger value="requests" className="flex-1 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg">
              Sell Requests
            </TabsTrigger>
            <TabsTrigger value="cars" className="flex-1 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg">
              Manage Cars
            </TabsTrigger>
            <TabsTrigger value="users" className="flex-1 py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg">
              Users
            </TabsTrigger>
          </TabsList>

          <TabsContent value="requests" className="p-6" data-testid="admin-requests-tab">
            {sellRequests.length > 0 ? (
              <div className="space-y-4">
                {sellRequests.map((request) => (
                  <div key={request.id} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl">
                    <div className="w-24 h-18 rounded-lg overflow-hidden bg-zinc-200 flex-shrink-0">
                      {request.images?.[0] && (
                        <img src={request.images[0]} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-zinc-900">{request.title}</h4>
                      <p className="text-sm text-zinc-500">
                        {request.brand} {request.model} • {request.year} • {request.mileage?.toLocaleString()} mi
                      </p>
                      <p className="text-sm text-zinc-400">Location: {request.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold text-zinc-900">${request.expected_price?.toLocaleString()}</p>
                      <Badge className={`mt-1 ${
                        request.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        request.status === 'approved' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      } border-0`}>
                        {request.status}
                      </Badge>
                    </div>
                    {request.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleApproveRequest(request.id)}
                          disabled={actionLoading === request.id}
                          className="bg-green-500 hover:bg-green-600 text-white"
                          data-testid={`approve-${request.id}`}
                        >
                          {actionLoading === request.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRejectRequest(request.id)}
                          disabled={actionLoading === request.id}
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          data-testid={`reject-${request.id}`}
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                <p className="text-zinc-500">No sell requests</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="cars" className="p-6" data-testid="admin-cars-tab">
            {cars.length > 0 ? (
              <div className="space-y-4">
                {cars.map((car) => (
                  <div key={car.id} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl">
                    <div className="w-24 h-18 rounded-lg overflow-hidden bg-zinc-200 flex-shrink-0">
                      {car.images?.[0] && (
                        <img src={car.images[0]} alt="" className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-zinc-900">{car.title}</h4>
                        {car.is_featured && (
                          <Badge className="bg-orange-100 text-orange-700 border-0">
                            <Star className="w-3 h-3 mr-1" /> Featured
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-zinc-500">
                        {car.brand} {car.model} • {car.year}
                      </p>
                      <p className="text-sm text-zinc-400 capitalize">Type: {car.listing_type}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-semibold text-zinc-900">${car.price?.toLocaleString()}</p>
                      <Badge className={`mt-1 ${
                        car.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-700'
                      } border-0`}>
                        {car.status}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={car.is_featured ? 'default' : 'outline'}
                        onClick={() => handleToggleFeatured(car.id)}
                        disabled={actionLoading === car.id}
                        className={car.is_featured ? 'bg-orange-500 hover:bg-orange-600' : ''}
                        data-testid={`feature-${car.id}`}
                      >
                        {actionLoading === car.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : car.is_featured ? (
                          <StarOff className="w-4 h-4" />
                        ) : (
                          <Star className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Car className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                <p className="text-zinc-500">No cars listed</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="users" className="p-6" data-testid="admin-users-tab">
            {users.length > 0 ? (
              <div className="space-y-4">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl">
                    <div className="w-12 h-12 rounded-full bg-zinc-200 flex items-center justify-center flex-shrink-0">
                      <Users className="w-6 h-6 text-zinc-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-zinc-900">{user.name}</h4>
                      <p className="text-sm text-zinc-500">{user.email}</p>
                    </div>
                    <Badge className={`${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-zinc-100 text-zinc-700'
                    } border-0`}>
                      {user.role}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateRole(user.id, user.role === 'admin' ? 'user' : 'admin')}
                      disabled={actionLoading === user.id}
                      data-testid={`toggle-role-${user.id}`}
                    >
                      {actionLoading === user.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        user.role === 'admin' ? 'Demote' : 'Promote'
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                <p className="text-zinc-500">No users</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
