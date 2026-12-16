import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bath, BedDouble, Heart, MapPin, Maximize2 } from 'lucide-react';
import { formatINR, resolveImageUrl } from '../services/api';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80';

export default function PropertyListRow({ property, isFavorited, onToggleFavorite }) {
  const coverImage =
    property.images && property.images.length > 0
      ? resolveImageUrl(property.images[0])
      : FALLBACK_IMAGE;

  const saved = typeof isFavorited === 'boolean' ? isFavorited : Boolean(property.is_favorited);

  return (
    <article className="group rounded-2xl border border-navy-100 bg-white overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col sm:flex-row">
      <div className="relative sm:w-72 h-52 sm:h-auto shrink-0 overflow-hidden bg-navy-100">
        <Link to={`/properties/${property.id}`} className="block w-full h-full">
          <img
            src={coverImage}
            alt={property.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(property.id)}
            aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}
            className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all shadow-sm ${
              saved
                ? 'bg-emerald-600 text-white'
                : 'bg-white/90 text-navy-700 hover:bg-white hover:text-emerald-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <span className="rounded-lg bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                  {property.property_type}
                </span>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {property.furnishing}
                </span>
              </div>
              <Link
                to={`/properties/${property.id}`}
                className="text-lg font-bold text-navy-900 group-hover:text-emerald-600 transition-colors"
              >
                {property.title}
              </Link>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="text-xl font-extrabold text-navy-900">{formatINR(property.rent)}</p>
              <p className="text-xs text-navy-500">per month</p>
            </div>
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-navy-600">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {property.address || `${property.location}, ${property.city || 'Chennai'}`}
            </span>
          </p>
          <p className="mt-2.5 text-sm text-navy-500 line-clamp-2">{property.description}</p>
        </div>

        <div className="pt-3.5 border-t border-navy-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-5 text-xs font-semibold text-navy-700">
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

          <Link
            to={`/properties/${property.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            View Details <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
