import catalogData from './produtos.json';

export type ProductCategorySlug =
  | 'smart-tvs'
  | 'tv-box-e-projetores'
  | 'climatizacao'
  | 'casa-inteligente'
  | 'automotivo'
  | 'audio-tech-e-casa'
  | 'planos-e-servicos';

export type StoreSlug = 'mercadolivre' | 'amazon' | 'magalu' | 'melhorplano' | 'oferta';

export interface ProductItem {
  name: string;
  subtitle: string;
  url: string;
  store: StoreSlug;
  storeLabel: string;
  category: ProductCategorySlug;
  badge?: string;
  image?: string;
  imageFit?: 'contain' | 'cover';
  price?: string;
  videoId: string;
  videoTitle: string;
  featured?: boolean;
}

export interface ProductCategory {
  slug: ProductCategorySlug;
  name: string;
  shortName: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  { slug: 'smart-tvs', name: 'Smart TVs', shortName: 'Smart TVs' },
  { slug: 'tv-box-e-projetores', name: 'TV Box, Sticks & Projetores', shortName: 'TV Box & Projetores' },
  { slug: 'climatizacao', name: 'Ar-Condicionado Inverter', shortName: 'Ar-Condicionado' },
  { slug: 'casa-inteligente', name: 'Câmeras Wi-Fi & Casa Inteligente', shortName: 'Câmeras Wi-Fi' },
  { slug: 'automotivo', name: 'Automotivo & Android Auto', shortName: 'Automotivo' },
  { slug: 'audio-tech-e-casa', name: 'Tablets, Áudio, NAS & Ferramentas', shortName: 'Tablets, Áudio & Tech' },
  { slug: 'planos-e-servicos', name: 'Planos de Celular, Fibra & Streaming', shortName: 'Planos & Fibra' },
];

export const PRODUCTS_UPDATED_AT: string = catalogData.updatedAt;
export const RECOMMENDED_PRODUCTS: ProductItem[] = catalogData.items as ProductItem[];
