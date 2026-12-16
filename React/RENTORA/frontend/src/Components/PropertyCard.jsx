import React from 'react';
import { Link } from 'react-router-dom';
import { Bath, BedDouble, Heart, MapPin, Maximize2 } from 'lucide-react';
import { formatINR, resolveImageUrl } from '../services/api';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80';

export default function PropertyCard({ property, isFavorited, onToggleFavorite }) {
  const coverImage =
    property.images && property.images.length > 0
      ? resolveImageUrl(property.images[0])
      : FALLBACK_IMAGE;

  const saved = typeof isFavorited === 'boolean' ? isFavorited : Boolean(property.is_favorited);

  return (
    <article className="group rounded-2xl border border-navy-100 bg-white overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative h-56 overflow-hidden bg-navy-100">
        <Link to={`/properties/${property.id}`} className="block w-full h-full">
          <img
            src={coverImage}
            alt={property.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 pointer-events-none">
          <span className="rounded-lg bg-navy-900/90 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-white">
            {property.property_type}
          </span>
          <span className="rounded-lg bg-emerald-600/95 backdrop-blur-sm px-2.5 py-1 text-xs font-semibold text-white">
            {property.furnishing}
          </span>
        </div>

        {/* Favorite button */}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(property.id);
            }}
            aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}
            className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all shadow-sm ${
              saved
                ? 'bg-emerald-600 text-white scale-105'
                : 'bg-white/90 text-navy-700 hover:bg-white hover:text-emerald-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Rent pill */}
        <div className="absolute bottom-3 left-3.5 rounded-xl bg-white/95 backdrop-blur-sm px-3 py-1.5 shadow-sm">
          <span className="text-base font-extrabold text-navy-900">
            {formatINR(property.rent)}
          </span>
          <span className="text-xs font-medium text-navy-500"> / month</span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <Link
            to={`/properties/${property.id}`}
            className="block text-base font-bold text-navy-900 group-hover:text-emerald-600 transition-colors line-clamp-1"
          >
            {property.title}
          </Link>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-navy-500 line-clamp-1">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {property.location}, {property.city || 'Chennai'}
            </span>
          </p>
        </div>

        <div className="pt-3.5 border-t border-navy-100 flex items-center justify-between text-xs font-semibold text-navy-700">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="w-4 h-4 text-emerald-600" />
            {property.bhk} BHK
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-emerald-600" />
            {property.bathrooms} Bath
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-emerald-600" />
            {property.area} sq.ft
          </span>
        </div>
      </div>
    </article>
  );
}
