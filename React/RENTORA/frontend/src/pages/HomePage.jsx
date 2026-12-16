import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import PropertyCard from '../components/PropertyCard';
import { PropertyCardSkeleton } from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { propertyService } from '../services/propertyService';
import { formatINR } from '../services/api';
import { useFavorites } from '../hooks/useFavorites';
import {
  CHENNAI_LOCALITIES,
  POPULAR_LOCALITY_CARDS,
  PROPERTY_TYPES,
  TESTIMONIALS,
} from '../assets/constants';

export default function HomePage() {
  const navigate = useNavigate();
  const { isFavorited, toggleFavorite } = useFavorites();

  const [locationInput, setLocationInput] = useState('');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [propertyType, setPropertyType] = useState('');

  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [recentProperties, setRecentProperties] = useState([]);
  const [locationStats, setLocationStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      setLoading(true);
      try {
        const [recentRes, locRes] = await Promise.all([
          propertyService.getProperties({ sort: 'newest', limit: 6 }),
          propertyService.getPopularLocations().catch(() => []),
        ]);
        if (!active) return;

        const items = recentRes.items || [];
        const featured = items.filter((p) => p.featured);
        setFeaturedProperties(featured.length >= 3 ? featured.slice(0, 3) : items.slice(0, 3));
        setRecentProperties(items.slice(0, 6));
        setLocationStats(locRes || []);
      } catch {
        if (active) {
          setFeaturedProperties([]);
          setRecentProperties([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (locationInput.trim()) params.set('location', locationInput.trim());
    if (minRent) params.set('min_rent', minRent);
    if (maxRent) params.set('max_rent', maxRent);
    if (propertyType) params.set('property_type', propertyType);
    navigate(`/explore?${params.toString()}`);
  };

  const getStatsForLocality = (name) =>
    locationStats.find((l) => l.location.toLowerCase() === name.toLowerCase());

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-950/95 via-navy-900/90 to-emerald-950/75" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-6">
              <MapPin className="w-3.5 h-3.5" />
              Chennai, Tamil Nadu · Verified Rentals
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              Find Your Space.{' '}
              <span className="text-emerald-400">Feel at Home.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-navy-200 max-w-2xl leading-relaxed">
              Discover handpicked apartments, independent houses, and villas across Adyar,
              Anna Nagar, OMR, Velachery, and Besant Nagar with interactive street maps and
              direct homeowner connections.
            </p>
          </div>

          {/* Main Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 rounded-2xl bg-white p-3 sm:p-4 shadow-2xl border border-navy-100 text-navy-900"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-4 relative">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-500 mb-1 px-1">
                  Location in Chennai
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    list="chennai-localities"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    placeholder="e.g. Adyar, Anna Nagar, OMR..."
                    className="w-full rounded-xl border border-navy-200 bg-navy-50/40 pl-9 pr-3 py-2.5 text-sm font-medium text-navy-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                  <datalist id="chennai-localities">
                    {CHENNAI_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-500 mb-1 px-1">
                  Min Rent (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={minRent}
                  onChange={(e) => setMinRent(e.target.value)}
                  placeholder="10,000"
                  className="w-full rounded-xl border border-navy-200 bg-navy-50/40 px-3 py-2.5 text-sm font-medium text-navy-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-500 mb-1 px-1">
                  Max Rent (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={maxRent}
                  onChange={(e) => setMaxRent(e.target.value)}
                  placeholder="50,000"
                  className="w-full rounded-xl border border-navy-200 bg-navy-50/40 px-3 py-2.5 text-sm font-medium text-navy-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-navy-500 mb-1 px-1">
                  Property Type
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full rounded-xl border border-navy-200 bg-navy-50/40 px-3 py-2.5 text-sm font-medium text-navy-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  <option value="">All Types</option>
                  {PROPERTY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition-colors h-[42px]"
                >
                  <Search className="w-4 h-4" />
                  Search
                </button>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-navy-100 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-navy-500">Quick Filters:</span>
              {['Adyar', 'Anna Nagar', 'Velachery', 'OMR / Sholinganallur', 'Besant Nagar'].map(
                (area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => navigate(`/explore?location=${encodeURIComponent(area)}`)}
                    className="rounded-lg bg-navy-50 px-2.5 py-1 font-semibold text-navy-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    {area}
                  </button>
                )
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Curated Homes
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
              Featured Properties in Chennai
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700"
          >
            Explore all listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : featuredProperties.length === 0 ? (
          <EmptyState
            title="No properties published yet"
            description="Be the first homeowner to list a rental house in Chennai, or check back shortly."
            actionLabel="Post a Property"
            actionTo="/add-property"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProperties.map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                isFavorited={isFavorited(prop.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      {/* Popular Chennai Locations */}
      <section className="bg-navy-50/60 border-y border-navy-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Neighborhood Guide
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
                Popular Chennai Locations
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-800 hover:text-emerald-600"
            >
              View map explorer <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {POPULAR_LOCALITY_CARDS.map((area) => {
              const stat = getStatsForLocality(area.name);
              return (
                <Link
                  key={area.name}
                  to={`/explore?location=${encodeURIComponent(area.name)}`}
                  className="group relative h-60 rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all"
                >
                  <img
                    src={area.image}
                    alt={area.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-900/35 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-extrabold">{area.name}</h3>
                      {stat && (
                        <span className="rounded-lg bg-emerald-600/90 px-2.5 py-1 text-xs font-bold">
                          {stat.count} {stat.count === 1 ? 'Home' : 'Homes'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-navy-100 mt-1">{area.tagline}</p>
                    {stat && stat.avg_rent > 0 && (
                      <p className="text-xs font-semibold text-emerald-300 mt-1.5">
                        Avg. {formatINR(stat.avg_rent)}/mo
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recently Added Houses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Fresh on RENTORA
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
              Recently Added Houses
            </h2>
          </div>
          <Link
            to="/explore?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 hover:text-emerald-700"
          >
            Browse newest <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : recentProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProperties.map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                isFavorited={isFavorited(prop.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        ) : null}
      </section>

      {/* Why Choose RENTORA */}
      <section className="bg-navy-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              The RENTORA Advantage
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Why Choose RENTORA for Your Next Home
            </h2>
            <p className="text-sm text-navy-200 mt-2">
              Designed from the ground up for Chennai renters and homeowners who value clarity,
              verified locations, and zero friction.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Direct Owner Connect',
                desc: 'Message or call verified homeowners directly without opaque middlemen.',
              },
              {
                icon: Compass,
                title: 'Interactive Street Maps',
                desc: 'Inspect exact OpenStreetMap pins, nearby metro stations, schools, and hospitals.',
              },
              {
                icon: CheckCircle2,
                title: 'Transparent Rent & Deposit',
                desc: 'Clear monthly rent, security deposit, furnishing status, and amenity checklists.',
              },
              {
                icon: Sparkles,
                title: 'Built to Scale Beyond Chennai',
                desc: 'Deep Chennai neighborhood expertise today, engineered for multi-city growth.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-navy-800/70 border border-navy-700 p-6 hover:border-emerald-500/50 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold">{item.title}</h3>
                  <p className="text-sm text-navy-200 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Community Stories
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
            Trusted by Chennai Tenants & Owners
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card flex flex-col justify-between"
            >
              <div>
                <Quote className="w-8 h-8 text-emerald-500/40 mb-3" />
                <p className="text-sm text-navy-700 leading-relaxed">“{t.quote}”</p>
              </div>
              <div className="mt-6 pt-4 border-t border-navy-100">
                <p className="text-sm font-bold text-navy-900">{t.name}</p>
                <p className="text-xs font-medium text-emerald-600 mt-0.5">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-gradient-to-r from-navy-900 to-emerald-900 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Have a rental property in Chennai?
            </h2>
            <p className="text-sm sm:text-base text-navy-100 mt-2">
              Publish your apartment, villa, or independent house in minutes and manage
              enquiries effortlessly from your Owner Dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/add-property"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-lg"
            >
              <Building2 className="w-4 h-4" />
              Post Your Property
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
            >
              Explore Rentals
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
