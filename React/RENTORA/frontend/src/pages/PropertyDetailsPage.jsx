import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  Compass,
  Heart,
  Mail,
  MapPin,
  Maximize2,
  MessageSquare,
  Phone,
  Sofa,
  User,
} from 'lucide-react';
import MainLayout from '../layouts/MainLayout';
import ImageGallery from '../components/ImageGallery';
import PropertyMap from '../components/PropertyMap';
import PropertyCard from '../components/PropertyCard';
import EnquiryModal from '../components/EnquiryModal';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { propertyService } from '../services/propertyService';
import { formatDistance, geocodingService } from '../services/geocodingService';
import { extractErrorMessage, formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useFavorites } from '../hooks/useFavorites';

export default function PropertyDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const { isFavorited, toggleFavorite } = useFavorites();

  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [landmarks, setLandmarks] = useState({ loaded: false, available: false, items: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      setLoading(true);
      setError('');
      try {
        const res = await propertyService.getPropertyById(id);
        if (!active) return;
        setProperty(res.property);
        setSimilarProperties(res.similar_properties || []);

        if (res.property?.latitude && res.property?.longitude) {
          const lmRes = await geocodingService.fetchNearbyLandmarks(
            res.property.latitude,
            res.property.longitude
          );
          if (active) {
            setLandmarks({
              loaded: true,
              available: lmRes.available,
              items: lmRes.items,
            });
          }
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Property not found.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetail();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  const handleOpenEnquiry = () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to send an enquiry to the owner.');
      navigate('/login');
      return;
    }
    if (user?.id === property?.owner_id) {
      toast.info('This is your own property listing.');
      return;
    }
    setEnquiryOpen(true);
  };

  if (loading) {
    return (
      <MainLayout>
        <LoadingSpinner fullScreen label="Loading property details..." />
      </MainLayout>
    );
  }

  if (error || !property) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold text-navy-900">Property Unavailable</h1>
          <p className="text-navy-600 mt-2">{error || 'We could not find this listing.'}</p>
          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Explore
          </Link>
        </div>
      </MainLayout>
    );
  }

  const saved = isFavorited(property.id);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-navy-600 hover:text-navy-900"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Chennai Listings
          </Link>

          <button
            type="button"
            onClick={() => toggleFavorite(property.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              saved
                ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                : 'border-navy-200 bg-white text-navy-700 hover:border-emerald-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current text-emerald-600' : ''}`} />
            {saved ? 'Saved to Favorites' : 'Save Property'}
          </button>
        </div>

        {/* Gallery */}
        <ImageGallery images={property.images} title={property.title} />

        {/* Main Content + Owner Sidebar */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Title & Key Specs */}
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="rounded-lg bg-navy-900 px-3 py-1 text-xs font-bold text-white">
                  {property.property_type}
                </span>
                <span className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {property.furnishing}
                </span>
                <span
                  className={`rounded-lg px-3 py-1 text-xs font-bold uppercase ${
                    property.availability_status === 'available'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {property.availability_status}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
                    {property.title}
                  </h1>
                  <p className="mt-2 flex items-start gap-2 text-sm text-navy-600">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      {property.address} ·{' '}
                      <strong className="text-navy-900">
                        {property.location}, {property.city}
                      </strong>
                    </span>
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <p className="text-3xl font-extrabold text-emerald-600">
                    {formatINR(property.rent)}
                  </p>
                  <p className="text-xs font-semibold text-navy-500">per month</p>
                  {property.deposit > 0 && (
                    <p className="text-xs text-navy-600 mt-1">
                      Deposit: <strong>{formatINR(property.deposit)}</strong>
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-navy-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl bg-navy-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-500">
                    <BedDouble className="w-4 h-4 text-emerald-600" /> Bedrooms
                  </div>
                  <p className="text-base font-extrabold text-navy-900 mt-1">
                    {property.bhk} BHK
                  </p>
                </div>
                <div className="rounded-xl bg-navy-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-500">
                    <Bath className="w-4 h-4 text-emerald-600" /> Bathrooms
                  </div>
                  <p className="text-base font-extrabold text-navy-900 mt-1">
                    {property.bathrooms} Bath
                  </p>
                </div>
                <div className="rounded-xl bg-navy-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-500">
                    <Maximize2 className="w-4 h-4 text-emerald-600" /> Built-up Area
                  </div>
                  <p className="text-base font-extrabold text-navy-900 mt-1">
                    {property.area} sq.ft
                  </p>
                </div>
                <div className="rounded-xl bg-navy-50/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-500">
                    <Sofa className="w-4 h-4 text-emerald-600" /> Furnishing
                  </div>
                  <p className="text-base font-extrabold text-navy-900 mt-1">
                    {property.furnishing}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
              <h2 className="text-xl font-extrabold text-navy-900 mb-3">
                About This Property
              </h2>
              <p className="text-sm sm:text-base text-navy-700 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Facilities & Amenities */}
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card">
              <h2 className="text-xl font-extrabold text-navy-900 mb-4">
                Facilities & Amenities
              </h2>
              {property.amenities && property.amenities.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100 px-3.5 py-2.5 text-sm font-semibold text-navy-800"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-navy-500">No additional amenities specified.</p>
              )}
            </div>

            {/* Interactive Map & Nearby Landmarks */}
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-navy-900 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-emerald-600" />
                    Location & Nearby Landmarks
                  </h2>
                  <p className="text-xs text-navy-500 mt-0.5">
                    Exact coordinates: {property.latitude.toFixed(5)},{' '}
                    {property.longitude.toFixed(5)} · Powered by OpenStreetMap
                  </p>
                </div>
              </div>

              <PropertyMap
                mode="detail"
                property={property}
                landmarks={landmarks.items}
                heightClass="h-[360px]"
              />

              <div>
                <h3 className="text-sm font-bold text-navy-900 mb-3">
                  Nearby Transit, Healthcare & Essentials
                </h3>
                {!landmarks.loaded ? (
                  <p className="text-xs text-navy-500">Fetching nearby OpenStreetMap places...</p>
                ) : !landmarks.available ? (
                  <p className="text-xs text-navy-500">
                    Live OpenStreetMap landmark data is currently unavailable. Explore the map
                    above for street-level details.
                  </p>
                ) : landmarks.items.length === 0 ? (
                  <p className="text-xs text-navy-500">
                    No tagged OpenStreetMap landmarks found within 1.6 km of this pin.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {landmarks.items.map((lm) => (
                      <div
                        key={lm.id}
                        className="flex items-center justify-between rounded-xl border border-navy-100 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-navy-900 truncate">{lm.name}</p>
                          <p className="text-emerald-600 font-semibold">{lm.category}</p>
                        </div>
                        <span className="shrink-0 rounded-lg bg-navy-50 px-2.5 py-1 font-bold text-navy-700">
                          {formatDistance(lm.distanceMeters)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sticky Owner Contact Card */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card sticky top-24 space-y-5">
              <div className="flex items-center gap-3.5 pb-4 border-b border-navy-100">
                <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                    Property Owner
                  </p>
                  <h3 className="text-lg font-extrabold text-navy-900">
                    {property.owner?.full_name || 'Verified Owner'}
                  </h3>
                </div>
              </div>

              {property.owner && (
                <div className="space-y-2.5 text-sm">
                  <a
                    href={`tel:${property.owner.phone}`}
                    className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3 font-semibold text-navy-800 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-600" />
                    <span>{property.owner.phone}</span>
                  </a>
                  <a
                    href={`mailto:${property.owner.email}`}
                    className="flex items-center gap-3 rounded-xl bg-navy-50 px-4 py-3 font-semibold text-navy-800 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-emerald-600" />
                    <span className="truncate">{property.owner.email}</span>
                  </a>
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenEnquiry}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                Send Enquiry / Schedule Visit
              </button>

              <div className="rounded-xl bg-navy-50/70 p-4 text-xs text-navy-600 space-y-1.5">
                <p className="font-bold text-navy-900 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  RENTORA Direct Guarantee
                </p>
                <p>
                  Your enquiry goes straight to the owner’s dashboard with zero brokerage
                  interference.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section className="mt-16 pt-12 border-t border-navy-100">
            <h2 className="text-2xl font-extrabold text-navy-900 mb-6">
              Similar Properties Nearby
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProperties.map((sim) => (
                <PropertyCard
                  key={sim.id}
                  property={sim}
                  isFavorited={isFavorited(sim.id)}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <EnquiryModal
        property={property}
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
      />
    </MainLayout>
  );
}
