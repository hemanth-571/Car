import { Link } from 'react-router-dom';
import { Car, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-zinc-900 text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
                <Car className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-semibold tracking-tight">AutoMotive</span>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Your trusted platform for car rentals and sales. Find your perfect ride today.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/rentals" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Rent a Car
                </Link>
              </li>
              <li>
                <Link to="/sales" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Buy a Car
                </Link>
              </li>
              <li>
                <Link to="/sell" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Sell Your Car
                </Link>
              </li>
              <li>
                <Link to="/compare" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Compare Cars
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-zinc-400 hover:text-white text-sm transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-zinc-400 text-sm">
                <Mail className="w-4 h-4" />
                support@automotive.com
              </li>
              <li className="flex items-center gap-3 text-zinc-400 text-sm">
                <Phone className="w-4 h-4" />
                +1 (555) 123-4567
              </li>
              <li className="flex items-start gap-3 text-zinc-400 text-sm">
                <MapPin className="w-4 h-4 mt-0.5" />
                123 Auto Street, Car City, CC 12345
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-800 text-center text-zinc-500 text-sm">
          <p>&copy; {new Date().getFullYear()} AutoMotive. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
