import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import MainLayout from '../layouts/MainLayout';

export default function NotFoundPage() {
  return (
    <MainLayout>
      <div className="min-h-[65vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg text-center">
          <p className="text-7xl font-extrabold text-emerald-600 font-display">404</p>
          <h1 className="mt-3 text-3xl font-extrabold text-navy-900">Page Not Found</h1>
          <p className="mt-3 text-sm sm:text-base text-navy-600">
            The rental listing or page you’re looking for may have moved or is no longer
            available. Let’s get you back home.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white hover:bg-navy-800 transition-colors"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-navy-200 px-5 py-3 text-sm font-bold text-navy-800 hover:border-emerald-500 hover:text-emerald-600 transition-colors"
            >
              <Compass className="w-4 h-4" />
              Explore Chennai Homes
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
