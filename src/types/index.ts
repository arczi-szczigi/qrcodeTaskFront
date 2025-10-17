// API Types
export interface Admin {
  id: string;
  email: string;
  restaurantId?: string;
  createdAt: string;
  updatedAt: string;
  restaurant?: Restaurant;
}

export interface Restaurant {
  id: string;
  name: string;
  street: string;
  city: string;
  postalCode: string;
  createdAt: string;
  updatedAt: string;
  menu?: MenuItem[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  ingredients: string;
  price: number;
  restaurantId: string;
  createdAt: string;
  updatedAt: string;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  restaurantId?: string;
}

export interface AuthResponse {
  admin: Admin;
  access_token: string;
}

// Form Types
export interface RestaurantFormData {
  name: string;
  street: string;
  city: string;
  postalCode: string;
}

export interface MenuItemFormData {
  name: string;
  description: string;
  ingredients: string;
  price: number;
}

// QR Code Types
export interface QRCodeData {
  restaurantId: string;
  restaurantName: string;
  menuUrl: string;
  qrCodeDataUrl: string; // base64 image
  generatedAt: string;
}

// Context Types
export interface AuthContextType {
  admin: Admin | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}
