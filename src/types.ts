export interface FurnitureItem {
  id: string;
  name: string;
  category: 'Sofa' | 'Bed' | 'Cabinet' | 'Table' | 'Wardrobe';
  image: string;
  description: string;
  basePrice: number;
}

export interface Quote {
  id: string;
  customerName: string;
  date: string;
  items: QuoteItem[];
  totalAmount: number;
}

export interface QuoteItem {
  designId?: string;
  designName: string;
  dimensions: {
    length: number;
    width: number;
    height: number;
    thickness?: number;
    unit: 'ft' | 'in' | 'cm';
  };
  woodType: string;
  woodRate: number;
  laborCharge: number;
  hardwareCost: number;
  finishingCost: number;
  estimatedQty: number; // sq ft
  subtotal: number;
}

export const WOOD_TYPES = [
  { name: 'Teak', factor: 1.2 },
  { name: 'Plywood', factor: 1.0 },
  { name: 'MDF', factor: 0.8 },
  { name: 'Pine', factor: 0.9 },
  { name: 'Rosewood', factor: 1.5 }
];

export const CATALOG_ITEMS: FurnitureItem[] = [
  {
    id: '1',
    name: 'Royal Teak Sofa',
    category: 'Sofa',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800',
    description: 'Minimalist 3-seater crafted with solid Teak wood and premium upholstery.',
    basePrice: 45000
  },
  {
    id: '2',
    name: 'Modern Walnut Bed',
    category: 'Bed',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&q=80&w=800',
    description: 'Low-profile platform bed with integrated headboard lighting.',
    basePrice: 65000
  },
  {
    id: '3',
    name: 'Minimal Wardrobe',
    category: 'Wardrobe',
    image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=800',
    description: 'Floor-to-ceiling wardrobe with sliding oak-finish doors.',
    basePrice: 75000
  },
  {
    id: '4',
    name: 'Rustic Dining Table',
    category: 'Table',
    image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&q=80&w=800',
    description: 'Heavy solid wood table seating 6, perfect for family dinners.',
    basePrice: 35000
  },
  {
    id: '5',
    name: 'Floating Bookshelf',
    category: 'Cabinet',
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800',
    description: 'Elegant wall-mounted storage with walnut veneer.',
    basePrice: 12000
  },
  {
    id: '6',
    name: 'Modern Sideboard',
    category: 'Cabinet',
    image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&q=80&w=800',
    description: 'Mid-century modern console for storage and display.',
    basePrice: 28000
  }
];
