export type PlaceType =
  | 'hotel'
  | 'gym'
  | 'neighborhood'
  | 'school'
  | 'cafe'
  | 'amusement'
  | 'restaurant'
  | 'hospital'
  | 'sports'
  | 'other';

export interface Place {
  id: string;
  name: string;
  type: PlaceType;
  rating: number;
  verificationCount: number;
  distance: number;
  latitude: number;
  longitude: number;
  address: string;
  price?: string;
  verified: boolean;
  trending: boolean;
  recentlyVerified: boolean;
  image: string;
  amenities: string[];
  description: string;
  hours: string;
  phone: string;
  dietType?: 'veg' | 'non-veg';
}
