import { useState, useEffect, useCallback } from "react";
import favoriteService from "../services/favoriteService";
import userService from "../services/userService";

/**
 * Get user identifier from localStorage or generate new one
 */
const getUserIdentifier = () => {
  return userService.getUserIdentifier();
};

/**
 * Custom hook for fetching favorites
 * @returns {Object} - { favorites, loading, error, refetch }
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const userIdentifier = getUserIdentifier();

  const fetchFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await favoriteService.getFavorites(userIdentifier);

      // Normalize different possible response shapes:
      // - { success: true, data: [...] }
      // - [...] (array directly)
      // - { success: false, message: '...' }
      if (!response) {
        setFavorites([]);
      } else if (Array.isArray(response)) {
        setFavorites(response);
      } else if (response.success && Array.isArray(response.data)) {
        setFavorites(response.data);
      } else if (response.data && Array.isArray(response.data)) {
        setFavorites(response.data);
      } else {
        // Unknown shape
        setFavorites([]);
        if (response.message) setError(response.message);
      }
    } catch (err) {
      setError(err.message || "An error occurred while fetching favorites");
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, [userIdentifier]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  return {
    favorites,
    loading,
    error,
    refetch: fetchFavorites,
  };
}

/**
 * Custom hook for toggling favorites
 * @returns {Object} - { toggleFavorite, loading, error }
 */
export function useToggleFavorite() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const userIdentifier = getUserIdentifier();

  const toggleFavorite = async (recipeId) => {
    try {
      setLoading(true);
      setError(null);

      const response = await favoriteService.toggleFavorite({
        recipe_id: recipeId,
        user_identifier: userIdentifier,
      });

      if (response.success) {
        return response.data;
      } else {
        setError(response.message || "Failed to toggle favorite");
        return null;
      }
    } catch (err) {
      setError(err.message || "An error occurred while toggling favorite");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    toggleFavorite,
    loading,
    error,
  };
}

/**
 * Custom hook to check if a recipe is favorited
 * @param {string} recipeId - Recipe ID
 * @returns {Object} - { isFavorited, loading, toggleFavorite }
 */
export function useIsFavorited(recipeId) {
  const { favorites, loading: fetchLoading, refetch } = useFavorites();
  const { toggleFavorite: toggle, loading: toggleLoading } =
    useToggleFavorite();

  const isFavorited = favorites.some((fav) => fav.id === recipeId);

  // Support multiple favorite shapes: string ids, objects with id or recipe_id
  const normalizedIsFavorited = (() => {
    if (!recipeId) return false;
    return favorites.some((fav) => {
      if (!fav) return false;
      if (typeof fav === "string" || typeof fav === "number") {
        return String(fav) === String(recipeId);
      }
      if (fav.id) return String(fav.id) === String(recipeId);
      if (fav.recipe_id) return String(fav.recipe_id) === String(recipeId);
      if (fav.recipe && fav.recipe.id) return String(fav.recipe.id) === String(recipeId);
      return false;
    });
  })();

  const toggleFavorite = async () => {
    const result = await toggle(recipeId);
    if (result) {
      await refetch();
    }
    return result;
  };

  return {
    isFavorited: normalizedIsFavorited,
    loading: fetchLoading || toggleLoading,
    toggleFavorite,
  };
}

export { getUserIdentifier };
