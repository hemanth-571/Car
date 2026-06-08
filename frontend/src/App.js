import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { CarListings } from './pages/CarListings';
import { CarDetail } from './pages/CarDetail';
import { ComparePage } from './pages/ComparePage';
import { Login, Register } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { SellCar } from './pages/SellCar';
import { Checkout } from './pages/Checkout';
import { AdminDashboard } from './pages/AdminDashboard';
import './App.css';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

const AppLayout = ({ children, hideFooter = false }) => (
  <>
    <Navbar />
    <main className="min-h-screen">{children}</main>
    {!hideFooter && <Footer />}
  </>
);

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<AppLayout><Home /></AppLayout>} />
      <Route path="/rentals" element={<AppLayout><CarListings listingType="rent" /></AppLayout>} />
      <Route path="/sales" element={<AppLayout><CarListings listingType="sale" /></AppLayout>} />
      <Route path="/cars/:id" element={<AppLayout><CarDetail /></AppLayout>} />
      <Route path="/compare" element={<AppLayout><ComparePage /></AppLayout>} />
      
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Protected Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <AppLayout hideFooter><Dashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/sell" element={
        <ProtectedRoute>
          <AppLayout hideFooter><SellCar /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/checkout" element={
        <ProtectedRoute>
          <AppLayout hideFooter><Checkout /></AppLayout>
        </ProtectedRoute>
      } />
      
      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute adminOnly>
          <AppLayout hideFooter><AdminDashboard /></AppLayout>
        </ProtectedRoute>
      } />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
