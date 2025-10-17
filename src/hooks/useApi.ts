'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Restaurant, MenuItem, RestaurantFormData, MenuItemFormData } from '@/types';

const API_BASE = 'http://localhost:3001/api';

export const useApi = () => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP Error: ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Wystąpił błąd';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return { apiCall, loading, error };
};

export const useRestaurants = () => {
  const { apiCall, loading, error } = useApi();

  const createRestaurant = async (data: RestaurantFormData): Promise<Restaurant> => {
    return await apiCall('/restaurants', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  };

  const updateRestaurant = async (id: string, data: Partial<RestaurantFormData>): Promise<Restaurant> => {
    return await apiCall(`/restaurants/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  };

  const getRestaurant = async (id: string): Promise<Restaurant> => {
    return await apiCall(`/restaurants/${id}`);
  };

  const getCurrentAdminProfile = async () => {
    return await apiCall('/admins/me');
  };

  return {
    createRestaurant,
    updateRestaurant,
    getRestaurant,
    getCurrentAdminProfile,
    loading,
    error,
  };
};

export const useMenuItems = () => {
  const { apiCall, loading, error } = useApi();

  const createMenuItem = async (data: MenuItemFormData & { restaurantId: string }): Promise<MenuItem> => {
    return await apiCall('/menu-items', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  };

  const updateMenuItem = async (id: string, data: Partial<MenuItemFormData>): Promise<MenuItem> => {
    return await apiCall(`/menu-items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  };

  const deleteMenuItem = async (id: string): Promise<void> => {
    await apiCall(`/menu-items/${id}`, {
      method: 'DELETE',
    });
  };

  const getRestaurantMenu = async (restaurantId: string): Promise<MenuItem[]> => {
    return await apiCall(`/restaurants/${restaurantId}/menu`);
  };

  return {
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
    getRestaurantMenu,
    loading,
    error,
  };
};

export const useQRCode = () => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateQRCode = async (restaurantId: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/restaurants/${restaurantId}/qr-code`, {
        method: 'GET',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP Error: ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Wystąpił błąd';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCodePDF = async (restaurantId: string, restaurantName: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/restaurants/${restaurantId}/qr-code/pdf`, {
        method: 'GET',
        headers: {
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP Error: ${response.status}`);
      }

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-menu-${restaurantName.toLowerCase().replace(/\s+/g, '-')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Wystąpił błąd';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    generateQRCode,
    downloadQRCodePDF,
    loading,
    error,
  };
};
