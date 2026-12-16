import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { favoriteService } from '../services/favoriteService';
import { extractErrorMessage } from '../services/api';

export function useFavorites() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavoriteIds(new Set());
      setFavorites([]);
      return;
    }
    setLoading(true);
    try {
      const items = await favoriteService.getFavorites();
      setFavorites(items);
      setFavoriteIds(new Set(items.map((item) => item.property_id)));
    } catch {
      // Silent fallback on background sync
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const toggleFavorite = useCallback(
    async (propertyId) => {
      if (!isAuthenticated) {
        toast.info('Please sign in to save favorite homes.');
        navigate('/login');
        return false;
      }

      const currentlySaved = favoriteIds.has(propertyId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (currentlySaved) next.delete(propertyId);
        else next.add(propertyId);
        return next;
      });

      try {
        if (currentlySaved) {
          await favoriteService.removeFavorite(propertyId);
          setFavorites((prev) => prev.filter((item) => item.property_id !== propertyId));
          toast.info('Removed from saved properties');
        } else {
          await favoriteService.addFavorite(propertyId);
          toast.success('Saved to your favorites');
          fetchFavorites();
        }
        return true;
      } catch (err) {
        // Rollback optimistic update
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (currentlySaved) next.add(propertyId);
          else next.delete(propertyId);
          return next;
        });
        toast.error(extractErrorMessage(err));
        return false;
      }
    },
    [favoriteIds, isAuthenticated, navigate, toast, fetchFavorites]
  );

  return {
    favorites,
    favoriteIds,
    loading,
    isFavorited: (id) => favoriteIds.has(id),
    toggleFavorite,
    refreshFavorites: fetchFavorites,
  };
}
