import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import PropertyCard from '../components/PropertyCard';
import PropertyListRow from '../components/PropertyListRow';
import PropertyMap from '../components/PropertyMap';
import EmptyState from '../components/EmptyState';
import { PropertyCardSkeleton } from '../components/LoadingSpinner';
import { propertyService } from '../services/propertyService';
import { extractErrorMessage } from '../services/api';
import { useFavorites } from '../hooks/useFavorites';
import { useDebounce } from '../hooks/useDebounce';
import {
  BHK_OPTIONS,
  CHENNAI_LOCALITIES,
  FURNISHING_OPTIONS,
  PROPERTY_TYPES,
} from '../assets/constants';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isFavorited, toggleFavorite } = useFavorites();

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    min_rent: searchParams.get('min_rent') || '',
    max_rent: searchParams.get('max_rent') || '',
    bhk: searchParams.get('bhk') || '',
    property_type: searchParams.get('property_type') || '',
    furnishing: searchParams.get('furnishing') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [showMap, setShowMap] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [properties, setProperties] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedQ = useDebounce(filters.q, 350);
  const debouncedLocation = useDebounce(filters.location, 350);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await propertyService.searchProperties({
        q: debouncedQ,
        location: debouncedLocation,
        min_rent: filters.min_rent,
        max_rent: filters.max_rent,
        bhk: filters.bhk,
        property_type: filters.property_type,
        furnishing: filters.furnishing,
        sort: filters.sort,
        page: filters.page,
        limit: 12,
      });
      setProperties(data.items || []);
      setMeta({
        total: data.total || 0,
        page: data.page || 1,
        total_pages: data.total_pages || 1,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load properties.'));
    } finally {
      setLoading(false);
    }
  }, [
    debouncedQ,
    debouncedLocation,
    filters.min_rent,
    filters.max_rent,
    filters.bhk,
    filters.property_type,
    filters.furnishing,
    filters.sort,
    filters.page,
  ]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  useEffect(() => {
    const next = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined && !(k === 'page' && v === 1)) {
        next.set(k, String(v));
      }
    });
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const resetFilters = () => {
    setFilters({
      q: '',
      location: '',
      min_rent: '',
      max_rent: '',
      bhk: '',
      property_type: '',
      furnishing: '',
      sort: 'newest',
      page: 1,
    });
  };

  return (
    <MainLayout>
      {/* Top Search & Toolbar */}
      <section className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold">
                Explore Rental Homes in Chennai
              </h1>
              <p className="text-sm text-navy-200 mt-1">
                Filter by neighborhood, rent, BHK, furnishing, and view live coordinates on
                OpenStreetMap.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowMobileFilters((v) => !v)}
                className="lg:hidden inline-flex items-center gap-2 rounded-xl bg-navy-800 px-4 py-2 text-sm font-semibold text-white"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>

              <button
                type="button"
                onClick={() => setShowMap((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  showMap
                    ? 'bg-emerald-600 text-white'
                    : 'bg-navy-800 text-navy-200 hover:text-white'
                }`}
              >
                <MapIcon className="w-4 h-4" />
                {showMap ? 'Hide Map' : 'Show Map'}
              </button>

              <div className="inline-flex rounded-xl bg-navy-800 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-navy-900'
                      : 'text-navy-200 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-navy-900'
                      : 'text-navy-200 hover:text-white'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  List
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Filters Sidebar */}
          <aside
            className={`lg:col-span-3 space-y-5 ${
              showMobileFilters ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card space-y-5 sticky top-20">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-navy-900 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                  Filter Homes
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-500 mb-1.5">
                  Keyword Search
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={filters.q}
                    onChange={(e) => updateFilter('q', e.target.value)}
                    placeholder="Title, street, landmark..."
                    className="w-full rounded-xl border border-navy-200 pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-500 mb-1.5">
                  Chennai Locality
                </label>
                <input
                  type="text"
                  list="explore-localities"
                  value={filters.location}
                  onChange={(e) => updateFilter('location', e.target.value)}
                  placeholder="All Chennai areas"
                  className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
                <datalist id="explore-localities">
                  {CHENNAI_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-500 mb-1.5">
                  Monthly Rent Range (₹)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={filters.min_rent}
                    onChange={(e) => updateFilter('min_rent', e.target.value)}
                    placeholder="Min"
                    className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={filters.max_rent}
                    onChange={(e) => updateFilter('max_rent', e.target.value)}
                    placeholder="Max"
                    className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-500 mb-1.5">
                  BHK Configuration
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {BHK_OPTIONS.map((opt) => {
                    const active = filters.bhk === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => updateFilter('bhk', active ? '' : opt.value)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                          active
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-navy-200 text-navy-700 hover:border-emerald-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-500 mb-1.5">
                  Property Type
                </label>
                <select
                  value={filters.property_type}
                  onChange={(e) => updateFilter('property_type', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">All Property Types</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-500 mb-1.5">
                  Furnishing Status
                </label>
                <select
                  value={filters.furnishing}
                  onChange={(e) => updateFilter('furnishing', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-3 py-2 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">Any Furnishing</option>
                  {FURNISHING_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          {/* Main Results + Map */}
          <div className="lg:col-span-9 space-y-6">
            {showMap && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-500">
                    Interactive OpenStreetMap · Synced with {properties.length} visible result(s)
                  </span>
                </div>
                <PropertyMap
                  mode="browse"
                  properties={properties}
                  heightClass="h-[340px] sm:h-[380px]"
                />
              </div>
            )}

            {/* Results Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy-100 bg-white px-5 py-3.5 shadow-sm">
              <p className="text-sm font-semibold text-navy-700">
                {loading
                  ? 'Searching properties...'
                  : `${meta.total} rental ${meta.total === 1 ? 'property' : 'properties'} found`}
              </p>

              <div className="flex items-center gap-2.5">
                <label className="text-xs font-bold text-navy-500 uppercase tracking-wider">
                  Sort:
                </label>
                <select
                  value={filters.sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="rounded-xl border border-navy-200 px-3 py-1.5 text-sm font-semibold text-navy-800 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Rent: Low to High</option>
                  <option value="price_desc">Rent: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 flex items-center justify-between">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={fetchProperties}
                  className="font-bold underline ml-4"
                >
                  Retry
                </button>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <PropertyCardSkeleton key={i} />
                ))}
              </div>
            ) : properties.length === 0 ? (
              <EmptyState
                title="No matching properties found"
                description="Try clearing a few filters or searching a nearby Chennai neighborhood."
                actionLabel="Reset All Filters"
                onAction={resetFilters}
              />
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    isFavorited={isFavorited(prop.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {properties.map((prop) => (
                  <PropertyListRow
                    key={prop.id}
                    property={prop}
                    isFavorited={isFavorited(prop.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && meta.total_pages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <button
                  type="button"
                  disabled={meta.page <= 1}
                  onClick={() => updateFilter('page', meta.page - 1)}
                  className="rounded-xl border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-sm font-semibold text-navy-600 px-3">
                  Page {meta.page} of {meta.total_pages}
                </span>
                <button
                  type="button"
                  disabled={meta.page >= meta.total_pages}
                  onClick={() => updateFilter('page', meta.page + 1)}
                  className="rounded-xl border border-navy-200 px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
