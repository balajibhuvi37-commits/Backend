import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';

const POPULAR_AREAS = [
  'Adyar',
  'Anna Nagar',
  'Velachery',
  'OMR / Sholinganallur',
  'Besant Nagar',
  'Nungambakkam',
];

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-navy-200 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo dark showTagline />
            <p className="text-sm text-navy-300 leading-relaxed">
              Chennai’s modern rental platform connecting verified homeowners directly with
              families, students, and professionals.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>Focused on Chennai, Tamil Nadu · Built to Scale</span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Explore Chennai
            </h4>
            <ul className="space-y-2.5 text-sm">
              {POPULAR_AREAS.map((area) => (
                <li key={area}>
                  <Link
                    to={`/explore?location=${encodeURIComponent(area)}`}
                    className="text-navy-300 hover:text-emerald-400 transition-colors"
                  >
                    Homes in {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/explore" className="text-navy-300 hover:text-emerald-400 transition-colors">
                  Browse All Rentals
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-navy-300 hover:text-emerald-400 transition-colors">
                  List Your Property
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-navy-300 hover:text-emerald-400 transition-colors">
                  Tenant & Owner Login
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-navy-300 hover:text-emerald-400 transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Chennai Office
            </h4>
            <ul className="space-y-3 text-sm text-navy-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>42 Sardar Patel Road, Adyar, Chennai, Tamil Nadu 600020</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 44 2442 8900</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>hello@rentora.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-navy-400">
          <p>© {new Date().getFullYear()} RENTORA Homes Pvt. Ltd. All rights reserved.</p>
          <p>Find Your Space. Feel at Home.</p>
        </div>
      </div>
    </footer>
  );
}
