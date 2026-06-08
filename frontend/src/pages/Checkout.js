import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { CheckCircle, Loader2, AlertCircle, Car, Calendar, MapPin } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { type, data, car } = location.state || {};

  const [paypalClientId, setPaypalClientId] = useState('');
  const [loading, setLoading] = useState(true);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    if (!type || !data || !car) {
      navigate('/');
      return;
    }
    fetchPaypalConfig();
  }, [type, data, car, navigate]);

  const fetchPaypalConfig = async () => {
    try {
      const response = await axios.get(`${API}/payments/config`);
      setPaypalClientId(response.data.client_id);
    } catch (error) {
      console.error('Error fetching PayPal config:', error);
      toast.error('Failed to load payment configuration');
    } finally {
      setLoading(false);
    }
  };

  const amount = type === 'rental' ? data.total_price : data.price;

  const createOrder = async () => {
    try {
      const orderId = `ORDER-${Date.now()}`;
      
      await axios.post(`${API}/payments/create-order`, {
        order_id: orderId,
        amount: amount,
        payment_type: type,
        reference_id: data.id
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      return orderId;
    } catch (error) {
      toast.error('Failed to create order');
      throw error;
    }
  };

  const onApprove = async (paypalData) => {
    setProcessingPayment(true);
    try {
      await axios.post(`${API}/payments/capture?order_id=${paypalData.orderID}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setPaymentSuccess(true);
      toast.success('Payment successful!');
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setProcessingPayment(false);
    }
  };

  const defaultImage = 'https://images.unsplash.com/photo-1570374910698-6db3d787e6fb?w=400&h=300&fit=crop';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!type || !data || !car) {
    return null;
  }

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6" data-testid="payment-success">
        <div className="bg-white rounded-2xl p-8 max-w-md text-center shadow-sm">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 mb-2">Payment Successful!</h1>
          <p className="text-zinc-600 mb-6">
            {type === 'rental' 
              ? 'Your rental has been confirmed. Check your dashboard for details.'
              : 'Your purchase has been confirmed. We will contact you shortly.'}
          </p>
          <div className="flex gap-3 justify-center">
            <Button
              onClick={() => navigate('/dashboard')}
              className="bg-orange-500 hover:bg-orange-600 text-white rounded-full"
              data-testid="go-to-dashboard-btn"
            >
              Go to Dashboard
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/')}
              className="rounded-full"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 py-12" data-testid="checkout-page">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-2xl font-bold text-zinc-900 mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-[1fr,400px] gap-8">
          {/* Order Summary */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-100 h-fit">
            <h2 className="font-semibold text-zinc-900 mb-4">Order Summary</h2>
            
            <div className="flex gap-4 mb-6 pb-6 border-b border-zinc-100">
              <div className="w-32 h-24 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0">
                <img
                  src={car.images?.[0] || defaultImage}
                  alt={car.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.src = defaultImage; }}
                />
              </div>
              <div>
                <h3 className="font-semibold text-zinc-900">{car.title}</h3>
                <p className="text-sm text-zinc-500">{car.brand} {car.model} • {car.year}</p>
                <div className="flex items-center gap-1 text-sm text-zinc-400 mt-2">
                  <MapPin className="w-4 h-4" />
                  {car.location}
                </div>
              </div>
            </div>

            {type === 'rental' && (
              <div className="space-y-3 mb-6 pb-6 border-b border-zinc-100">
                <div className="flex items-center gap-2 text-zinc-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    {new Date(data.start_date).toLocaleDateString()} - {new Date(data.end_date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">${car.rental_price_per_day}/day × {Math.ceil((new Date(data.end_date) - new Date(data.start_date)) / (1000 * 60 * 60 * 24))} days</span>
                  <span className="font-medium">${data.total_price}</span>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center">
              <span className="font-semibold text-zinc-900">Total</span>
              <span className="text-2xl font-bold text-orange-500 font-mono">
                ${amount?.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Payment Section */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-100">
            <h2 className="font-semibold text-zinc-900 mb-4">Payment</h2>

            {paypalClientId ? (
              <PayPalScriptProvider options={{ 
                clientId: paypalClientId,
                currency: 'USD'
              }}>
                <PayPalButtons
                  style={{ 
                    layout: 'vertical',
                    color: 'gold',
                    shape: 'rect',
                    label: 'pay'
                  }}
                  createOrder={createOrder}
                  onApprove={onApprove}
                  onError={(err) => {
                    console.error('PayPal Error:', err);
                    toast.error('Payment failed. Please try again.');
                  }}
                  disabled={processingPayment}
                />
              </PayPalScriptProvider>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-xl text-yellow-700">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm">PayPal is not configured. Please contact support.</p>
              </div>
            )}

            {processingPayment && (
              <div className="flex items-center justify-center gap-2 mt-4">
                <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
                <span className="text-zinc-600">Processing payment...</span>
              </div>
            )}

            <p className="text-xs text-zinc-400 text-center mt-4">
              By completing this purchase, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
