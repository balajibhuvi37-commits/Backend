import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Loader2,
  MapPin,
  Search,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import PropertyMap from '../components/PropertyMap';
import ImageUploader from '../components/ImageUploader';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { propertyService } from '../services/propertyService';
import { geocodingService } from '../services/geocodingService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  AMENITIES_LIST,
  CHENNAI_LOCALITIES,
  FURNISHING_OPTIONS,
  PROPERTY_TYPES,
  SUPPORTED_CITIES,
} from '../assets/constants';

export default function AddPropertyPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '',
    description: '',
    rent: '',
    deposit: '',
    city: 'Chennai',
    location: '',
    address: '',
    latitude: '',
    longitude: '',
    bhk: '2',
    bathrooms: '2',
    area: '',
    property_type: 'Apartment',
    furnishing: 'Semi-Furnished',
    amenities: [],
    images: [],
    availability_status: 'available',
  });

  const [geoQuery, setGeoQuery] = useState('');
  const [geoResults, setGeoResults] = useState([]);
  const [geoLoading, setGeoLoading] = useState(false);

  const [pageLoading, setPageLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;
    async function loadPropertyForEdit() {
      setPageLoading(true);
      try {
        const res = await propertyService.getPropertyById(id);
        if (!active) return;
        const p = res.property;
        setForm({
          title: p.title || '',
          description: p.description || '',
          rent: String(p.rent || ''),
          deposit: p.deposit ? String(p.deposit) : '',
          city: p.city || 'Chennai',
          location: p.location || '',
          address: p.address || '',
          latitude: String(p.latitude || ''),
          longitude: String(p.longitude || ''),
          bhk: String(p.bhk || '2'),
          bathrooms: String(p.bathrooms || '2'),
          area: String(p.area || ''),
          property_type: p.property_type || 'Apartment',
          furnishing: p.furnishing || 'Semi-Furnished',
          amenities: p.amenities || [],
          images: p.images || [],
          availability_status: p.availability_status || 'available',
        });
      } catch (err) {
        toast.error(extractErrorMessage(err, 'Failed to load property for editing.'));
        navigate('/owner/dashboard');
      } finally {
        if (active) setPageLoading(false);
      }
    }
    loadPropertyForEdit();
    return () => {
      active = false;
    };
  }, [id, isEditMode, navigate, toast]);

  const handleField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleGeoSearch = async () => {
    const query = geoQuery.trim() || `${form.address} ${form.location}`.trim();
    if (!query) {
      toast.info('Type a Chennai street, landmark, or area to locate on the map.');
      return;
    }
    setGeoLoading(true);
    try {
      const results = await geocodingService.searchAddress(query, form.city || 'Chennai');
      setGeoResults(results);
      if (results.length === 0) {
        toast.info('No exact OpenStreetMap match found. Click directly on the map to drop your pin.');
      } else {
        const first = results[0];
        setForm((prev) => ({
          ...prev,
          latitude: first.lat.toFixed(6),
          longitude: first.lng.toFixed(6),
          location: prev.location || first.suburb || '',
          address: prev.address || first.displayName,
        }));
      }
    } catch {
      toast.error('Unable to query OpenStreetMap search right now. You can still click the map directly.');
    } finally {
      setGeoLoading(false);
    }
  };

  const handleMapSelect = async (lat, lng) => {
    setForm((prev) => ({
      ...prev,
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
    }));
    try {
      const rev = await geocodingService.reverseGeocode(lat, lng);
      if (rev) {
        setForm((prev) => ({
          ...prev,
          location: prev.location || rev.suburb || '',
          address: prev.address || rev.displayName || '',
        }));
      }
    } catch {
      // Coordinates still set accurately even if reverse geocode is unavailable
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);

    if (form.title.trim().length < 5) {
      setError('Property title must be at least 5 characters.');
      return;
    }
    if (form.description.trim().length < 20) {
      setError('Description must be at least 20 characters.');
      return;
    }
    if (!form.rent || Number(form.rent) < 1000) {
      setError('Please enter a valid monthly rent (minimum ₹1,000).');
      return;
    }
    if (!form.location.trim() || !form.address.trim()) {
      setError('Both locality and full address are required.');
      return;
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) {
      setError('Please select the property location on the OpenStreetMap picker.');
      return;
    }
    if (!form.area || Number(form.area) < 100) {
      setError('Area must be at least 100 sq. ft.');
      return;
    }
    if (form.images.length === 0) {
      setError('Please upload at least one property photo.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      rent: Number(form.rent),
      deposit: form.deposit ? Number(form.deposit) : null,
      city: form.city.trim() || 'Chennai',
      location: form.location.trim(),
      address: form.address.trim(),
      latitude: lat,
      longitude: lng,
      bhk: Number(form.bhk),
      bathrooms: Number(form.bathrooms),
      area: Number(form.area),
      property_type: form.property_type,
      furnishing: form.furnishing,
      amenities: form.amenities,
      images: form.images,
      availability_status: form.availability_status,
    };

    setSubmitting(true);
    try {
      const saved = isEditMode
        ? await propertyService.updateProperty(id, payload)
        : await propertyService.createProperty(payload);

      toast.success(
        isEditMode ? 'Property updated successfully!' : 'Property published on RENTORA!'
      );
      navigate(`/properties/${saved.id}`);
    } catch (err) {
      const msg = extractErrorMessage(err);
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (pageLoading) {
    return (
      <MainLayout>
        <LoadingSpinner fullScreen label="Loading property editor..." />
      </MainLayout>
    );
  }

  const parsedLat = parseFloat(form.latitude);
  const parsedLng = parseFloat(form.longitude);
  const selectedPosition =
    Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && !(parsedLat === 0 && parsedLng === 0)
      ? { lat: parsedLat, lng: parsedLng }
      : null;

  return (
    <MainLayout>
      <div className="bg-navy-900 text-white py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/owner/dashboard"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300 mb-3"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Owner Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {isEditMode ? 'Edit Property Listing' : 'Post a Rental Property in Chennai'}
          </h1>
          <p className="text-sm text-navy-200 mt-1">
            Provide clear photos, accurate OpenStreetMap coordinates, and transparent rent
            details.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <section className="rounded-2xl border border-navy-100 bg-white p-6 sm:p-8 shadow-card space-y-5">
            <h2 className="text-lg font-extrabold text-navy-900">1. Property Overview</h2>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                Property Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => handleField('title', e.target.value)}
                placeholder="e.g. Spacious 3 BHK Sea-Breeze Apartment near Besant Nagar Beach"
                className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                Detailed Description *
              </label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => handleField('description', e.target.value)}
                placeholder="Describe natural lighting, ventilation, nearby metro/schools, parking, water supply, and tenant preferences..."
                className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Monthly Rent (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={form.rent}
                  onChange={(e) => handleField('rent', e.target.value)}
                  placeholder="28000"
                  className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Security Deposit (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.deposit}
                  onChange={(e) => handleField('deposit', e.target.value)}
                  placeholder="100000"
                  className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Listing Status
                </label>
                <select
                  value={form.availability_status}
                  onChange={(e) => handleField('availability_status', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="available">Available</option>
                  <option value="rented">Rented</option>
                  <option value="paused">Paused</option>
                </select>
              </div>
            </div>
          </section>

          {/* Specifications */}
          <section className="rounded-2xl border border-navy-100 bg-white p-6 sm:p-8 shadow-card space-y-5">
            <h2 className="text-lg font-extrabold text-navy-900">2. Specifications</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Property Type *
                </label>
                <select
                  value={form.property_type}
                  onChange={(e) => handleField('property_type', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Furnishing *
                </label>
                <select
                  value={form.furnishing}
                  onChange={(e) => handleField('furnishing', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                >
                  {FURNISHING_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  BHK *
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={form.bhk}
                  onChange={(e) => handleField('bhk', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Bathrooms *
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  required
                  value={form.bathrooms}
                  onChange={(e) => handleField('bathrooms', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Area (sq. ft.) *
                </label>
                <input
                  type="number"
                  min="100"
                  required
                  value={form.area}
                  onChange={(e) => handleField('area', e.target.value)}
                  placeholder="1450"
                  className="w-full rounded-xl border border-navy-200 px-3 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Location & OpenStreetMap Picker */}
          <section className="rounded-2xl border border-navy-100 bg-white p-6 sm:p-8 shadow-card space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-navy-900">
                3. Location & Interactive Map Pin
              </h2>
              <p className="text-xs text-navy-500 mt-0.5">
                Search your Chennai street via OpenStreetMap or click anywhere on the map to place
                your exact property pin.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  City *
                </label>
                <select
                  value={form.city}
                  onChange={(e) => handleField('city', e.target.value)}
                  className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                >
                  {SUPPORTED_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Locality / Area *
                </label>
                <input
                  type="text"
                  list="add-prop-localities"
                  required
                  value={form.location}
                  onChange={(e) => handleField('location', e.target.value)}
                  placeholder="e.g. Adyar, Anna Nagar, Velachery"
                  className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
                <datalist id="add-prop-localities">
                  {CHENNAI_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                Full Street Address *
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => handleField('address', e.target.value)}
                placeholder="Door No, Street Name, Landmark, Pincode"
                className="w-full rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Geocode Lookup */}
            <div className="rounded-xl bg-navy-50/70 border border-navy-100 p-4 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-navy-600">
                Find Coordinates on OpenStreetMap
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={geoQuery}
                    onChange={(e) => setGeoQuery(e.target.value)}
                    placeholder="Search street or landmark, e.g. Gandhi Nagar 2nd Main Road, Adyar"
                    className="w-full rounded-xl border border-navy-200 bg-white pl-9 pr-3 py-2 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleGeoSearch}
                  disabled={geoLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 transition-colors"
                >
                  {geoLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                  Locate on Map
                </button>
              </div>

              {geoResults.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {geoResults.map((res, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({
                          ...prev,
                          latitude: res.lat.toFixed(6),
                          longitude: res.lng.toFixed(6),
                          location: prev.location || res.suburb || '',
                          address: prev.address || res.displayName,
                        }));
                        setGeoResults([]);
                      }}
                      className="w-full text-left rounded-lg bg-white border border-navy-200 px-3 py-2 text-xs text-navy-700 hover:border-emerald-500"
                    >
                      {res.displayName}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <PropertyMap
              mode="picker"
              selectedPosition={selectedPosition}
              onSelectLocation={handleMapSelect}
              heightClass="h-[340px]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.latitude}
                  onChange={(e) => handleField('latitude', e.target.value)}
                  placeholder="Click map or search above (e.g. 13.0067)"
                  className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy-600 mb-1.5">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={form.longitude}
                  onChange={(e) => handleField('longitude', e.target.value)}
                  placeholder="Click map or search above (e.g. 80.2565)"
                  className="w-full rounded-xl border border-navy-200 px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Amenities */}
          <section className="rounded-2xl border border-navy-100 bg-white p-6 sm:p-8 shadow-card space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">4. Amenities & Facilities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
              {AMENITIES_LIST.map((amenity) => {
                const selected = form.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold text-left transition-all ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-navy-200 text-navy-700 hover:border-navy-300'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-emerald-600 text-white'
                          : 'border border-navy-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                    </span>
                    <span className="truncate">{amenity}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Images */}
          <section className="rounded-2xl border border-navy-100 bg-white p-6 sm:p-8 shadow-card space-y-4">
            <div>
              <h2 className="text-lg font-extrabold text-navy-900">5. Property Photos *</h2>
              <p className="text-xs text-navy-500 mt-0.5">
                Upload high-resolution photos of the living room, bedrooms, kitchen, and exterior.
              </p>
            </div>
            <ImageUploader
              images={form.images}
              onChange={(urls) => handleField('images', urls)}
            />
          </section>

          <div className="flex items-center justify-end gap-4">
            <Link
              to="/owner/dashboard"
              className="rounded-xl border border-navy-200 px-5 py-3 text-sm font-bold text-navy-700 hover:bg-navy-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 text-sm font-bold text-white shadow-lg hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isEditMode ? 'Updating...' : 'Publishing...'}
                </>
              ) : isEditMode ? (
                'Save Property Changes'
              ) : (
                'Publish Property'
              )}
            </button>
          </div>
        </form>
      </div>
    </MainLayout>
  );
}
