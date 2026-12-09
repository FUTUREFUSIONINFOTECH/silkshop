import { AppLang, Product, ProductCategory } from '../types/boutique';

export const SILK_CATEGORIES: ProductCategory[] = [
  'பட்டுச் சேலை',
  'பட்டுப் பாவாடை சட்டை',
  'பட்டுப் பாவாடை தாவணி',
  'பட்டு வேஷ்டி சட்டை',
];

export const CATEGORY_LABELS: Record<'All' | ProductCategory, { ta: string; en: string; shortTa: string; shortEn: string }> = {
  All: {
    ta: 'அனைத்தும்',
    en: 'All',
    shortTa: 'அனைத்தும்',
    shortEn: 'All',
  },
  'பட்டுச் சேலை': {
    ta: 'பட்டுச் சேலை',
    en: 'Pattu Sarees',
    shortTa: 'சேலை',
    shortEn: 'Sarees',
  },
  'பட்டுப் பாவாடை சட்டை': {
    ta: 'பட்டுப் பாவாடை சட்டை',
    en: 'Pattu Pavadai Sattai',
    shortTa: 'பாவாடை',
    shortEn: 'Pavadai',
  },
  'பட்டுப் பாவாடை தாவணி': {
    ta: 'பட்டுப் பாவாடை தாவணி',
    en: 'Pattu Pavadai Dhavani',
    shortTa: 'தாவணி',
    shortEn: 'Dhavani',
  },
  'பட்டு வேஷ்டி சட்டை': {
    ta: 'பட்டு வேஷ்டி சட்டை',
    en: 'Pattu Veshti Sattai',
    shortTa: 'வேஷ்டி',
    shortEn: 'Veshti',
  },
};

export function getCategoryLabel(cat: 'All' | ProductCategory, lang: AppLang): string {
  return CATEGORY_LABELS[cat]?.[lang] || cat;
}

export function getShortCategoryLabel(cat: 'All' | ProductCategory, lang: AppLang): string {
  const entry = CATEGORY_LABELS[cat];
  if (!entry) return cat;
  return lang === 'ta' ? entry.shortTa : entry.shortEn;
}

export function getProductName(p: Product, lang: AppLang): string {
  return lang === 'en' && p.nameEn ? p.nameEn : p.name;
}

export function getProductCollection(p: Product, lang: AppLang): string {
  return lang === 'en' && p.collectionEn ? p.collectionEn : p.collection;
}

export function getProductDesc(p: Product, lang: AppLang): string {
  return lang === 'en' && p.descriptionEn ? p.descriptionEn : p.description;
}

export function getProductFabric(p: Product, lang: AppLang): string {
  return lang === 'en' && p.fabricEn ? p.fabricEn : p.fabric;
}

export function getProductCare(p: Product, lang: AppLang): string {
  return lang === 'en' && p.careEn ? p.careEn : p.care;
}
