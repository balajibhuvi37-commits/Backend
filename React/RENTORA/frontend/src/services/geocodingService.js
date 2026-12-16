const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function formatDistance(meters) {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export const geocodingService = {
  async searchAddress(query, city = 'Chennai') {
    const searchQ = query.toLowerCase().includes(city.toLowerCase())
      ? query
      : `${query}, ${city}, Tamil Nadu, India`;

    const url = new URL(`${NOMINATIM_BASE}/search`);
    url.searchParams.set('q', searchQ);
    url.searchParams.set('format', 'json');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('limit', '5');

    const res = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error('Unable to search address on OpenStreetMap');
    }
    const items = await res.json();
    return items.map((item) => ({
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      suburb:
        item.address?.suburb ||
        item.address?.neighbourhood ||
        item.address?.city_district ||
        item.address?.town ||
        '',
      city: item.address?.city || item.address?.state_district || city,
    }));
  },

  async reverseGeocode(lat, lng) {
    const url = new URL(`${NOMINATIM_BASE}/reverse`);
    url.searchParams.set('lat', String(lat));
    url.searchParams.set('lon', String(lng));
    url.searchParams.set('format', 'json');
    url.searchParams.set('addressdetails', '1');

    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const item = await res.json();
    return {
      displayName: item.display_name || '',
      suburb:
        item.address?.suburb ||
        item.address?.neighbourhood ||
        item.address?.city_district ||
        item.address?.road ||
        '',
      city: item.address?.city || item.address?.state_district || 'Chennai',
    };
  },

  async fetchNearbyLandmarks(lat, lng, radiusMeters = 1600) {
    const query = `
      [out:json][timeout:12];
      (
        node["railway"~"station|subway_entrance"](around:${radiusMeters},${lat},${lng});
        node["highway"="bus_stop"](around:${radiusMeters},${lat},${lng});
        node["amenity"~"hospital|clinic|school|college|university|pharmacy"](around:${radiusMeters},${lat},${lng});
        node["shop"="supermarket"](around:${radiusMeters},${lat},${lng});
        node["leisure"="park"](around:${radiusMeters},${lat},${lng});
      );
      out body 30;
    `;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch(OVERPASS_URL, {
        method: 'POST',
        body: query,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return { available: false, items: [] };

      const data = await res.json();
      const seen = new Set();
      const parsed = (data.elements || [])
        .filter((el) => el.tags && el.tags.name && el.lat && el.lon)
        .map((el) => {
          const tags = el.tags;
          let category = 'Landmark';
          if (tags.railway) category = 'Transit / Metro';
          else if (tags.highway === 'bus_stop') category = 'Bus Stop';
          else if (tags.amenity === 'hospital' || tags.amenity === 'clinic' || tags.amenity === 'pharmacy')
            category = 'Healthcare';
          else if (tags.amenity === 'school' || tags.amenity === 'college' || tags.amenity === 'university')
            category = 'Education';
          else if (tags.shop === 'supermarket') category = 'Shopping';
          else if (tags.leisure === 'park') category = 'Park';

          return {
            id: String(el.id),
            name: tags.name,
            category,
            lat: el.lat,
            lng: el.lon,
            distanceMeters: haversineMeters(lat, lng, el.lat, el.lon),
          };
        })
        .filter((item) => {
          const key = `${item.name.toLowerCase()}-${item.category}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .sort((a, b) => a.distanceMeters - b.distanceMeters)
        .slice(0, 12);

      return { available: true, items: parsed };
    } catch {
      clearTimeout(timer);
      return { available: false, items: [] };
    }
  },
};
