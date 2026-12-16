import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  User,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isOwner, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardPath = isOwner ? '/owner/dashboard' : '/tenant/dashboard';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-emerald-600' : 'text-navy-700 hover:text-navy-900'
    }`;

  const initials = (user?.full_name || 'R')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-navy-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/explore" className={navLinkClass}>
              Explore Homes
            </NavLink>
            {isOwner && (
              <NavLink to="/add-property" className={navLinkClass}>
                List Property
              </NavLink>
            )}
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-navy-800 hover:text-emerald-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600 transition-colors"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <>
                {isOwner ? (
                  <Link
                    to="/add-property"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Post Property
                  </Link>
                ) : (
                  <Link
                    to="/tenant/dashboard?tab=favorites"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-navy-200 px-3.5 py-2 text-sm font-semibold text-navy-700 hover:border-emerald-500 hover:text-emerald-600 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    Saved
                  </Link>
                )}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    className="flex items-center gap-2.5 rounded-xl border border-navy-200 bg-white px-2.5 py-1.5 hover:border-navy-300 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-lg bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                      {initials}
                    </span>
                    <div className="text-left leading-tight">
                      <p className="text-xs font-bold text-navy-900 max-w-[110px] truncate">
                        {user?.full_name}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                        {user?.role}
                      </p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-navy-500" />
                  </button>

                  {menuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setMenuOpen(false)}
                      />
                      <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-navy-100 bg-white shadow-xl py-2 z-20">
                        <Link
                          to={dashboardPath}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50"
                        >
                          <LayoutDashboard className="w-4 h-4 text-emerald-600" />
                          {isOwner ? 'Owner Dashboard' : 'Tenant Dashboard'}
                        </Link>
                        {isOwner && (
                          <Link
                            to="/add-property"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50"
                          >
                            <Building2 className="w-4 h-4 text-emerald-600" />
                            Add New Property
                          </Link>
                        )}
                        <Link
                          to={`${dashboardPath}?tab=settings`}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50"
                        >
                          <User className="w-4 h-4 text-navy-500" />
                          Account Settings
                        </Link>
                        <div className="my-1.5 border-t border-navy-100" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-xl text-navy-800 hover:bg-navy-50"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-navy-100 bg-white px-4 py-4 space-y-3">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-semibold text-navy-800"
          >
            Home
          </NavLink>
          <NavLink
            to="/explore"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-semibold text-navy-800"
          >
            Explore Homes
          </NavLink>
          {isOwner && (
            <NavLink
              to="/add-property"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-semibold text-emerald-700"
            >
              Post a Property
            </NavLink>
          )}
          <NavLink
            to="/contact"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-semibold text-navy-800"
          >
            Contact
          </NavLink>

          <div className="pt-3 border-t border-navy-100 flex flex-col gap-2.5">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center rounded-xl border border-navy-200 py-2.5 text-sm font-semibold text-navy-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center rounded-xl bg-navy-900 py-2.5 text-sm font-semibold text-white"
                >
                  Create Account
                </Link>
              </>
            ) : (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center rounded-xl bg-navy-900 py-2.5 text-sm font-semibold text-white"
                >
                  {isOwner ? 'Owner Dashboard' : 'Tenant Dashboard'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
