import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  FileText,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import { formatINR, useBoutique } from '../context/BoutiqueContext';
import { BOUTIQUE_IMAGES } from '../data/seedData';
import {
  Order,
  OrderStatus,
  PaymentGateway,
  PaymentMethod,
  Product,
  ProductCategory,
} from '../types/boutique';
import {
  getCategoryLabel,
  getProductCollection,
  getProductName,
} from '../utils/i18n';
import { ProductZoomModal } from './ProductZoomModal';
import { SafeImage } from './SafeImage';

const SPOTLIGHT_CATEGORIES: Array<{
  id: ProductCategory;
  labelTa: string;
  labelEn: string;
  subtitleTa: string;
  subtitleEn: string;
  fallbackImg: string;
}> = [
  {
    id: 'பட்டுச் சேலை',
    labelTa: 'பட்டுச் சேலை',
    labelEn: 'Pattu Sarees',
    subtitleTa: 'காஞ்சி, சாஃப்ட், டிஷ்யூ, ஆரணி',
    subtitleEn: 'Kanchi, Soft, Tissue & Arni',
    fallbackImg: BOUTIQUE_IMAGES.kanchipuramBridal,
  },
  {
    id: 'பட்டுப் பாவாடை சட்டை',
    labelTa: 'பட்டுப் பாவாடை சட்டை',
    labelEn: 'Pattu Pavadai Sattai',
    subtitleTa: 'சிறுமிகள் பாரம்பரிய பட்டு',
    subtitleEn: 'Girls Traditional Silk Set',
    fallbackImg: BOUTIQUE_IMAGES.pavadaiYellowMaroon,
  },
  {
    id: 'பட்டுப் பாவாடை தாவணி',
    labelTa: 'பட்டுப் பாவாடை தாவணி',
    labelEn: 'Pattu Pavadai Dhavani',
    subtitleTa: '3-பீஸ் பட்டு தாவணி செட்',
    subtitleEn: '3-Piece Half Saree Set',
    fallbackImg: BOUTIQUE_IMAGES.dhavaniPinkTeal,
  },
  {
    id: 'பட்டு வேஷ்டி சட்டை',
    labelTa: 'பட்டு வேஷ்டி சட்டை',
    labelEn: 'Pattu Veshti Sattai',
    subtitleTa: 'மணமகன் ஜரிகை பட்டு செட்',
    subtitleEn: 'Groom Zari Silk Set',
    fallbackImg: BOUTIQUE_IMAGES.veshtiMaroonGold,
  },
];

const TRACKING_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

function getSwatches(product: Product): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const v of product.variants) {
    if (v.colourHex && !seen.has(v.colourHex)) {
      seen.add(v.colourHex);
      list.push(v.colourHex);
    }
    if (list.length >= 4) break;
  }
  return list;
}

export function CustomerWebsiteView() {
  const {
    boutiqueInfo,
    products,
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    wishlist,
    toggleWishlist,
    coupons,
    isCustomerSignedIn,
    activeCustomer,
    signInCustomer,
    signOutCustomer,
    addCustomerAddress,
    orders,
    placeOnlineOrder,
    updateOrderStatus,
    setInvoiceOrder,
    notify,
    lang,
    toggleLang,
  } = useBoutique();

  const catalogRef = useRef<HTMLElement | null>(null);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [selectedVariety, setSelectedVariety] = useState<string>('All');
  const [onlySaved, setOnlySaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc' | 'discount'>('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState(60000);
  const [sizeFilter, setSizeFilter] = useState('All');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Modals & Drawers
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState<'orders' | 'profile'>('orders');

  // Coupon
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponError, setCouponError] = useState('');

  // Checkout
  const [selectedAddressId, setSelectedAddressId] = useState(activeCustomer.addresses[0]?.id || '');
  const [addingAddress, setAddingAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Office',
    line1: '',
    city: 'Madurai',
    state: 'Tamil Nadu',
    pincode: '625012',
  });
  const [gateway, setGateway] = useState<PaymentGateway>('Razorpay');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Return request
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');

  // Login form
  const [authForm, setAuthForm] = useState({
    name: activeCustomer.name,
    mobile: activeCustomer.mobile,
    email: activeCustomer.email,
    otp: '',
    otpSent: false,
  });

  const scrollToCatalog = (cat?: 'All' | ProductCategory, savedMode = false) => {
    if (cat !== undefined) {
      setSelectedCategory(cat);
      setSelectedVariety('All');
    }
    setOnlySaved(savedMode);
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const dynamicCategories = useMemo<Array<'All' | ProductCategory>>(() => {
    const present = new Set<ProductCategory>();
    products.forEach((p) => {
      if (p.isAvailable) present.add(p.category);
    });
    return ['All', ...Array.from(present)];
  }, [products]);

  const sareeVarieties = useMemo(() => {
    const seen = new Map<string, { ta: string; en: string }>();
    products.forEach((p) => {
      if (p.isAvailable && p.category === 'பட்டுச் சேலை') {
        if (!seen.has(p.collection)) {
          seen.set(p.collection, {
            ta: p.collection,
            en: p.collectionEn || p.collection,
          });
        }
      }
    });
    return Array.from(seen.entries()).map(([key, labels]) => ({ key, ...labels }));
  }, [products]);

  const allSizes = useMemo(() => {
    const s = new Set<string>();
    products.forEach((p) => p.variants.forEach((v) => s.add(v.size)));
    return ['All', ...Array.from(s)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.isAvailable) return false;
      if (onlySaved && !wishlist.includes(p.id)) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (
        selectedCategory === 'பட்டுச் சேலை' &&
        selectedVariety !== 'All' &&
        p.collection !== selectedVariety
      ) {
        return false;
      }
      if (p.discountPrice > maxPrice) return false;
      if (sizeFilter !== 'All' && !p.variants.some((v) => v.size === sizeFilter && v.stock > 0)) {
        return false;
      }
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          (p.nameEn && p.nameEn.toLowerCase().includes(q)) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          getCategoryLabel(p.category, 'en').toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q) ||
          (p.collectionEn && p.collectionEn.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q) ||
          (p.descriptionEn && p.descriptionEn.toLowerCase().includes(q)) ||
          p.variants.some((v) => v.colour.toLowerCase().includes(q))
        )
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.discountPrice - b.discountPrice);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.discountPrice - a.discountPrice);
    if (sortBy === 'newest') return [...list].sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
    if (sortBy === 'discount') {
      return [...list].sort(
        (a, b) => (b.price - b.discountPrice) / Math.max(1, b.price) - (a.price - a.discountPrice) / Math.max(1, a.price)
      );
    }
    return list;
  }, [products, onlySaved, wishlist, selectedCategory, selectedVariety, maxPrice, sizeFilter, searchQuery, sortBy]);

  const savedCount = wishlist.filter((id) => products.some((p) => p.id === id && p.isAvailable)).length;
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const couponObj = coupons.find((c) => c.code === appliedCoupon && c.active);
  const discount =
    couponObj && subtotal >= couponObj.minOrder
      ? couponObj.type === 'percent'
        ? Math.round((subtotal * couponObj.value) / 100)
        : couponObj.value
      : 0;
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount =
    subtotal > 0
      ? Math.round(
          cart.reduce(
            (sum, i) => sum + (((i.unitPrice * i.quantity) / subtotal) * taxable * i.gstRate) / 100,
            0
          )
        )
      : 0;
  const deliveryCharge =
    subtotal === 0 || subtotal >= boutiqueInfo.freeDeliveryThreshold
      ? 0
      : boutiqueInfo.standardDeliveryFee;
  const grandTotal = taxable + taxAmount + deliveryCharge;
  const freeDeliveryRemaining = Math.max(0, boutiqueInfo.freeDeliveryThreshold - subtotal);
  const freeDeliveryPct =
    boutiqueInfo.freeDeliveryThreshold > 0
      ? Math.min(100, Math.round((subtotal / boutiqueInfo.freeDeliveryThreshold) * 100))
      : 100;

  const customerOrders = orders.filter(
    (o) => o.customerId === activeCustomer.id || o.customerMobile === activeCustomer.mobile
  );

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const first = product.variants.find((v) => v.stock > 0);
    if (!first) {
      notify('Out of stock');
      return;
    }
    addToCart(product, first.id, 1);
    setJustAddedId(product.id);
    window.setTimeout(() => setJustAddedId((curr) => (curr === product.id ? null : curr)), 1000);
  };

  const handleApplyCoupon = (override?: string) => {
    const code = (override ?? couponInput).trim().toUpperCase();
    if (override) setCouponInput(code);
    const found = coupons.find((c) => c.code === code && c.active);
    if (!found) {
      setCouponError(
        lang === 'ta'
          ? 'PATTU10, FIRST500 அல்லது MUHURTHAM15 முயற்சிக்கவும்'
          : 'Try PATTU10, FIRST500, or MUHURTHAM15'
      );
      setAppliedCoupon('');
      return;
    }
    if (subtotal < found.minOrder) {
      setCouponError(`Minimum order ${formatINR(found.minOrder)} required`);
      setAppliedCoupon('');
      return;
    }
    setCouponError('');
    setAppliedCoupon(found.code);
    notify(`Coupon ${found.code} applied`);
  };

  const handlePlaceOrder = () => {
    const addr =
      activeCustomer.addresses.find((a) => a.id === selectedAddressId) ||
      activeCustomer.addresses[0];
    const line = addr
      ? `${addr.line1}, ${addr.city}, ${addr.state} ${addr.pincode}`
      : `${boutiqueInfo.address}, ${boutiqueInfo.cityState}`;
    const order = placeOnlineOrder({
      deliveryAddress: line,
      paymentMethod,
      paymentGateway: paymentMethod === 'COD' ? 'Cash on Delivery' : gateway,
      couponCode: appliedCoupon || undefined,
      discount,
      deliveryCharge,
    });
    setAppliedCoupon('');
    setCouponInput('');
    setConfirmedOrder(order);
  };

  return (
    <div className="b360-bg b360-ink min-h-[760px] flex flex-col">
      {/* Subtle Top Store Announcement Bar */}
      <div className="px-6 py-2 b360-btn-primary text-[11px] flex flex-wrap items-center justify-between gap-2">
        <span>
          {lang === 'ta' ? (
            <>
              100% தூய பட்டு ஆடைகள் மட்டுமே · {formatINR(boutiqueInfo.freeDeliveryThreshold)}-க்கு மேல் இலவச டெலிவரி · கூப்பன்:{' '}
              <strong className="font-mono">PATTU10</strong>
            </>
          ) : (
            <>
              100% Pure Silk Collection · Free delivery above {formatINR(boutiqueInfo.freeDeliveryThreshold)} · Code:{' '}
              <strong className="font-mono">PATTU10</strong>
            </>
          )}
        </span>
        <span className="font-mono opacity-90 hidden sm:inline">
          {lang === 'ta' ? 'மதுரை' : 'Madurai'} · {boutiqueInfo.phone}
        </span>
      </div>

      {/* Storefront Header (3 clean zones) */}
      <header className="sticky top-0 z-20 h-16 px-6 lg:px-10 border-b b360-border b360-bg/95 backdrop-blur-xs flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('All');
            setSelectedVariety('All');
            setOnlySaved(false);
            setSearchQuery('');
          }}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer"
        >
          <SafeImage
            src={BOUTIQUE_IMAGES.brandLogo}
            alt="Thirupass Silks Logo"
            className="w-10 h-10 rounded-lg object-cover border border-amber-500/35 shrink-0"
          />
          <div>
            <div className="font-display text-xl lg:text-2xl font-semibold tracking-tight leading-none b360-ink">
              {lang === 'en' ? 'Thirupass Silks' : boutiqueInfo.name}
            </div>
            <div className="text-[10px] tracking-[0.08em] b360-muted mt-0.5">
              {lang === 'en' ? 'திருப்பாஸ் சில்க்ஸ் · Madurai' : 'Thirupass Silks · மதுரை'}
            </div>
          </div>
        </button>

        <nav aria-label="Store categories" className="hidden lg:flex items-center gap-5 text-xs font-medium">
          {(
            [
              ['All', lang === 'ta' ? 'அனைத்தும்' : 'All'],
              ['பட்டுச் சேலை', lang === 'ta' ? 'பட்டுச் சேலை' : 'Pattu Sarees'],
              ['பட்டுப் பாவாடை சட்டை', lang === 'ta' ? 'பாவாடை சட்டை' : 'Pavadai Sattai'],
              ['பட்டுப் பாவாடை தாவணி', lang === 'ta' ? 'பாவாடை தாவணி' : 'Pavadai Dhavani'],
              ['பட்டு வேஷ்டி சட்டை', lang === 'ta' ? 'வேஷ்டி சட்டை' : 'Veshti Sattai'],
            ] as Array<['All' | ProductCategory, string]>
          ).map(([id, label]) => {
            const active = selectedCategory === id && !onlySaved;
            return (
              <button
                key={id}
                type="button"
                onClick={() => scrollToCatalog(id, false)}
                className={`py-1 whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'b360-primary-text border-b-2 border-[var(--b360-primary)]'
                    : 'b360-muted hover:b360-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle Tamil or English"
            className="inline-flex items-center gap-1 px-2.5 h-9 rounded-lg border b360-border b360-surface text-[11px] font-medium b360-ink hover:border-[var(--b360-primary)] cursor-pointer"
          >
            <span className={lang === 'ta' ? 'b360-primary-text font-semibold' : 'b360-muted'}>தமிழ்</span>
            <span className="b360-muted">|</span>
            <span className={lang === 'en' ? 'b360-primary-text font-semibold' : 'b360-muted'}>EN</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToCatalog('All', true)}
            aria-label="Saved wishlist"
            className={`relative w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              onlySaved ? 'b360-secondary-bg b360-primary-text' : 'b360-muted hover:b360-ink hover:b360-surface'
            }`}
          >
            <Heart className={`w-[18px] h-[18px] ${onlySaved ? 'fill-current' : ''}`} />
            {savedCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full b360-btn-primary text-[9px] font-mono flex items-center justify-center tabular-nums">
                {savedCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            aria-label="Account and orders"
            className="w-9 h-9 rounded-full flex items-center justify-center b360-muted hover:b360-ink hover:b360-surface cursor-pointer"
          >
            <User className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-1.5 pl-3 pr-3.5 h-9 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{lang === 'ta' ? 'பை' : 'Bag'}</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="relative h-[440px] lg:h-[500px] w-full overflow-hidden b360-surface">
        <SafeImage
          src={BOUTIQUE_IMAGES.heroAtelier}
          alt={`${boutiqueInfo.name} Madurai silk showroom`}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/82 via-black/48 to-black/15 flex items-center">
          <div className="max-w-xl px-6 lg:px-14 text-white space-y-4">
            <div className="text-[11px] uppercase tracking-[0.16em] text-white/80 font-medium">
              {lang === 'ta'
                ? 'மதுரை அவனியாபுரம் · 100% பிரத்யேக பட்டு சேகரிப்பு'
                : 'Madurai Avaniyapuram · 100% Pure Silk Showroom'}
            </div>
            <h1 className="font-display text-3xl lg:text-5xl font-semibold leading-[1.12] tracking-tight">
              {lang === 'ta'
                ? 'பாரம்பரிய தூய பட்டு ஆடைகள்.'
                : 'Heirloom Pure Silk Weaves.'}
            </h1>
            <p className="text-sm text-white/85 leading-relaxed max-w-md">
              {lang === 'ta'
                ? 'திருப்பாஸ் சில்க்ஸ் — பட்டுச் சேலை (காஞ்சி, சாஃப்ட், டிஷ்யூ, ஆரணி, பனாரசி), பட்டுப் பாவாடை சட்டை, பட்டுப் பாவாடை தாவணி மற்றும் பட்டு வேஷ்டி சட்டை ஆகிய நான்கு தூய பட்டு வகைகள்.'
                : 'Thirupass Silks — exclusive pure silk Pattu Sarees (Kanchipuram, Soft Silk, Tissue, Arni & Banarasi), Pattu Pavadai Sattai, Pattu Pavadai Dhavani, and Pattu Veshti Sattai.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToCatalog('All', false)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg b360-btn-primary text-xs font-semibold cursor-pointer"
              >
                {lang === 'ta' ? 'பட்டு சேகரிப்பைப் பார்க்க' : 'Explore Silk Collection'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCatalog('பட்டுச் சேலை', false)}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/40 bg-black/30 backdrop-blur-xs text-white text-xs font-medium hover:bg-black/50 cursor-pointer"
              >
                {lang === 'ta' ? 'பட்டுச் சேலை வகைகள் (6)' : 'Pattu Saree Varieties (6)'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category Visual Strip — Exactly 4 Pure Silk Categories */}
      <section className="px-6 lg:px-10 py-10 border-b b360-border">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <div className="text-[11px] uppercase tracking-[0.12em] b360-primary-text font-semibold">
              {lang === 'ta' ? 'பிரத்யேக பட்டு வகைகள்' : 'Exclusive Silk Categories'}
            </div>
            <h2 className="font-display text-2xl font-semibold b360-ink mt-0.5">
              {lang === 'ta' ? 'நான்கு தூய பட்டு சேகரிப்புகள்' : 'Four Pure Silk Collections'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => scrollToCatalog('All', false)}
            className="text-xs font-medium b360-primary-text inline-flex items-center gap-1 cursor-pointer"
          >
            {lang === 'ta' ? 'அனைத்தும்' : 'View All'} ({products.filter((p) => p.isAvailable).length})
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {SPOTLIGHT_CATEGORIES.map((cat) => {
            const matched = products.filter((p) => p.isAvailable && p.category === cat.id);
            const thumb = matched[0]?.imageUrl || cat.fallbackImg;
            const active = selectedCategory === cat.id && !onlySaved;
            const label = lang === 'ta' ? cat.labelTa : cat.labelEn;
            const subtitle = lang === 'ta' ? cat.subtitleTa : cat.subtitleEn;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => scrollToCatalog(cat.id, false)}
                className={`group text-left rounded-xl overflow-hidden border transition-colors cursor-pointer ${
                  active ? 'border-[var(--b360-primary)]' : 'b360-border hover:border-[var(--b360-primary)]'
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden b360-surface">
                  <SafeImage
                    src={thumb}
                    alt={label}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <div className="text-xs font-semibold leading-tight">{label}</div>
                    <div className="text-[10px] text-white/80 mt-0.5 tabular-nums">
                      {subtitle} · {matched.length}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Product Catalogue */}
      <section ref={catalogRef} className="px-6 lg:px-10 py-10 space-y-6 flex-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl lg:text-3xl font-semibold b360-ink">
              {onlySaved
                ? lang === 'ta'
                  ? 'விருப்பப் பட்டியல்'
                  : 'Saved Wishlist'
                : selectedCategory === 'All'
                  ? lang === 'ta'
                    ? 'அனைத்து தூய பட்டு ஆடைகள்'
                    : 'All Pure Silk Products'
                  : getCategoryLabel(selectedCategory, lang)}
            </h2>
            <p className="text-xs b360-muted mt-1 tabular-nums">
              {lang === 'ta'
                ? `${filteredProducts.length} ஆடைகள் · நெசவை பெரிதாக்கிப் பார்க்க ஆடையைத் தட்டவும்`
                : `Showing ${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'} · Click any piece for magnifying glass zoom & multiple angles`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 b360-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'ta' ? 'பட்டு, நிறம், SKU தேடவும்...' : 'Search silk, weave, colour, SKU...'}
                className="w-full pl-8 pr-8 py-2 text-xs rounded-lg border b360-border b360-surface b360-ink"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 b360-muted hover:b360-ink cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 text-xs rounded-lg border b360-border b360-surface b360-ink cursor-pointer"
            >
              <option value="featured">{lang === 'ta' ? 'வரிசை: சிறப்பு' : 'Sort: Featured'}</option>
              <option value="newest">{lang === 'ta' ? 'புதிய வரவுகள்' : 'Sort: New Arrivals'}</option>
              <option value="price-asc">{lang === 'ta' ? 'விலை: குறைவிலிருந்து' : 'Price: Low to High'}</option>
              <option value="price-desc">{lang === 'ta' ? 'விலை: அதிகமிருந்து' : 'Price: High to Low'}</option>
              <option value="discount">{lang === 'ta' ? 'அதிக தள்ளுபடி' : 'Biggest Discount'}</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg border cursor-pointer ${
                showFilters
                  ? 'border-[var(--b360-primary)] b360-secondary-bg b360-primary-text font-medium'
                  : 'b360-border b360-surface b360-ink'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'வடிகட்டி' : 'Filters'}
            </button>
          </div>
        </div>

        {/* Category filter bar */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border cursor-pointer ${
                onlySaved
                  ? 'b360-btn-primary border-transparent'
                  : 'b360-border b360-surface b360-ink'
              }`}
            >
              <Heart className={`w-3 h-3 ${onlySaved ? 'fill-current' : ''}`} />
              {lang === 'ta' ? 'விருப்பம்' : 'Saved'} ({savedCount})
            </button>
            {dynamicCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedVariety('All');
                  setOnlySaved(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat && !onlySaved
                    ? 'b360-btn-primary'
                    : 'b360-surface border b360-border b360-muted hover:b360-ink'
                }`}
              >
                {getCategoryLabel(cat, lang)}
              </button>
            ))}
          </div>

          {/* Silk Saree Weave Sub-Filter */}
          {selectedCategory === 'பட்டுச் சேலை' && !onlySaved && sareeVarieties.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] b360-muted shrink-0 pr-1">
                {lang === 'ta' ? 'சேலை வகை:' : 'Weave:'}
              </span>
              <button
                type="button"
                onClick={() => setSelectedVariety('All')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 border cursor-pointer ${
                  selectedVariety === 'All'
                    ? 'border-[var(--b360-primary)] b360-secondary-bg b360-primary-text'
                    : 'b360-border b360-bg b360-muted hover:b360-ink'
                }`}
              >
                {lang === 'ta' ? 'அனைத்து சேலைகள்' : 'All Weaves'}
              </button>
              {sareeVarieties.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setSelectedVariety(v.key)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 border cursor-pointer ${
                    selectedVariety === v.key
                      ? 'border-[var(--b360-primary)] b360-secondary-bg b360-primary-text'
                      : 'b360-border b360-bg b360-muted hover:b360-ink'
                  }`}
                >
                  {lang === 'ta' ? v.ta : v.en}
                </button>
              ))}
            </div>
          )}
        </div>

        {showFilters && (
          <div className="p-4 rounded-xl border b360-border b360-surface grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="flex justify-between b360-muted mb-1.5">
                <span>Maximum Price</span>
                <span className="font-mono font-semibold b360-ink tabular-nums">
                  {formatINR(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={1500}
                max={60000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[var(--b360-primary)]"
              />
            </div>
            <div>
              <div className="b360-muted mb-1.5">Size Availability</div>
              <div className="flex flex-wrap gap-1.5">
                {allSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSizeFilter(sz)}
                    className={`px-2.5 py-1 rounded-md border text-[11px] cursor-pointer ${
                      sizeFilter === sz
                        ? 'b360-btn-primary border-transparent font-medium'
                        : 'b360-border b360-bg b360-ink'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center space-y-3 border rounded-2xl b360-border b360-surface">
            <div className="text-base font-medium b360-ink">
              {onlySaved
                ? lang === 'ta'
                  ? 'உங்கள் விருப்பப் பட்டியல் காலியாக உள்ளது'
                  : 'Your wishlist is empty'
                : lang === 'ta'
                  ? 'பொருத்தமான பட்டு ஆடைகள் இல்லை'
                  : 'No silk pieces match these filters'}
            </div>
            <p className="text-xs b360-muted">
              {lang === 'ta'
                ? 'வடிகட்டிகளை மாற்றி மீண்டும் முயற்சிக்கவும்.'
                : 'Try resetting your search or adjusting the price and size filters.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedVariety('All');
                setOnlySaved(false);
                setSearchQuery('');
                setMaxPrice(60000);
                setSizeFilter('All');
              }}
              className="px-4 py-2 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
            >
              {lang === 'ta' ? 'அனைத்தையும் காட்டு' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
            {filteredProducts.map((p) => {
              const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
              const isSaved = wishlist.includes(p.id);
              const isAdded = justAddedId === p.id;
              const swatches = getSwatches(p);
              const disc =
                p.price > p.discountPrice
                  ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
                  : 0;

              return (
                <div
                  key={p.id}
                  onClick={() => setActiveProduct(p)}
                  className="group cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden border b360-border b360-surface">
                    <SafeImage
                      src={p.imageUrl}
                      alt={getProductName(p, lang)}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(p.id);
                      }}
                      aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[var(--b360-primary)] text-white'
                          : 'bg-white/85 text-zinc-700 hover:bg-white'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>

                    {totalStock > 0 ? (
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(e, p)}
                        className={`absolute bottom-2.5 left-2.5 right-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer opacity-95 lg:opacity-0 lg:group-hover:opacity-100 ${
                          isAdded
                            ? 'bg-emerald-600 text-white opacity-100'
                            : 'bg-white/95 text-zinc-900 hover:bg-[var(--b360-primary)] hover:text-white'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> {lang === 'ta' ? 'பையில் சேர்க்கப்பட்டது' : 'Added to Bag'}
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" /> {lang === 'ta' ? 'விரைவாக சேர்' : 'Quick Add'}
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                        <span className="px-3 py-1 rounded-md bg-black/75 text-white text-xs font-medium">
                          {lang === 'ta' ? 'விற்றுத் தீர்ந்தது' : 'Sold Out'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] b360-muted">
                      <span className="truncate">
                        {getProductCollection(p, lang)}
                      </span>
                      {swatches.length > 0 && (
                        <div className="flex items-center gap-1 shrink-0">
                          {swatches.slice(0, 3).map((hex) => (
                            <span
                              key={hex}
                              className="w-2.5 h-2.5 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold b360-ink line-clamp-2 leading-snug">
                      {getProductName(p, lang)}
                    </h3>
                    <div className="flex items-baseline gap-2 tabular-nums pt-0.5">
                      <span className="text-sm font-semibold b360-ink">
                        {formatINR(p.discountPrice)}
                      </span>
                      {p.price > p.discountPrice && (
                        <span className="text-xs b360-muted line-through">
                          {formatINR(p.price)}
                        </span>
                      )}
                      {disc > 0 && (
                        <span className="text-[11px] b360-primary-text font-semibold">
                          {lang === 'ta' ? `${disc}% தள்ளுபடி` : `${disc}% off`}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Thirupass Silks Madurai Footer */}
      <footer className="border-t b360-border b360-surface px-6 lg:px-10 py-10 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <SafeImage
                src={BOUTIQUE_IMAGES.brandLogo}
                alt="Thirupass Silks Madurai"
                className="w-12 h-12 rounded-xl object-cover border border-amber-500/35 shrink-0"
              />
              <div>
                <div className="font-display text-xl font-semibold b360-ink leading-tight">
                  {lang === 'en' ? 'Thirupass Silks' : boutiqueInfo.name}
                </div>
                <div className="text-[11px] b360-muted">Madurai · Pure Silk</div>
              </div>
            </div>
            <p className="b360-muted leading-relaxed">
              {lang === 'en'
                ? 'Exclusive Pure Silk Showroom — Kanchipuram Sarees, Pattu Pavadai Sattai, Dhavani & Groom Veshti Sets.'
                : boutiqueInfo.tagline}
            </p>
            <p className="text-[11px] b360-muted font-mono">
              GSTIN: {boutiqueInfo.gstin} · thirupass.com
            </p>
          </div>
          <div className="space-y-2">
            <div className="font-semibold b360-ink uppercase tracking-wider text-[11px]">
              {lang === 'ta' ? 'மதுரை தலைமைக் கிளை' : 'Madurai Flagship Store'}
            </div>
            <div className="flex items-start gap-2 b360-muted">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 b360-primary-text" />
              <span>
                {boutiqueInfo.address}, {boutiqueInfo.cityState}
              </span>
            </div>
            <div className="flex items-center gap-2 b360-muted">
              <Clock className="w-3.5 h-3.5 shrink-0 b360-primary-text" />
              <span>{boutiqueInfo.openingHours}</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-semibold b360-ink uppercase tracking-wider text-[11px]">
              {lang === 'ta' ? 'வாடிக்கையாளர் சேவை' : 'Customer Care & Orders'}
            </div>
            <div className="flex items-center gap-2 b360-muted font-mono">
              <Phone className="w-3.5 h-3.5 shrink-0 b360-primary-text" />
              <span>+91 70109 62278 · +91 90038 02009 · +91 90921 65752</span>
            </div>
            <div className="flex items-center gap-2 b360-muted">
              <Mail className="w-3.5 h-3.5 shrink-0 b360-primary-text" />
              <span>{boutiqueInfo.email}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Multi-Angle Hover Magnifying Glass & Fullscreen Zoom Modal */}
      {activeProduct && (
        <ProductZoomModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onOpenCart={() => setCartOpen(true)}
        />
      )}

      {/* Shopping Bag Slide-over Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md h-full b360-bg b360-ink border-l b360-border flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b b360-border flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">
                Shopping Bag ({cartCount})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="w-8 h-8 rounded-lg border b360-border flex items-center justify-center b360-muted hover:b360-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                <ShoppingBag className="w-8 h-8 b360-muted opacity-50" />
                <div className="text-sm font-semibold">Your bag is empty</div>
                <p className="text-xs b360-muted">
                  {lang === 'ta'
                    ? 'காஞ்சிபுரம் பட்டு, சாஃப்ட் சில்க், பாவாடை சட்டை, தாவணி மற்றும் வேஷ்டி சேகரிப்புகளைப் பார்க்கவும்.'
                    : 'Explore Kanchipuram Pattu, Soft Silk, Tissue Silk, Pavadai Sattai, Dhavani & Veshti sets.'}
                </p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="px-4 py-2 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="px-5 py-3 border-b b360-border b360-surface space-y-1.5 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 b360-primary-text shrink-0" />
                    {freeDeliveryRemaining === 0 ? (
                      <span className="font-medium">Free insured delivery unlocked</span>
                    ) : (
                      <span>
                        Add <strong className="tabular-nums">{formatINR(freeDeliveryRemaining)}</strong>{' '}
                        more for free shipping
                      </span>
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--b360-primary)] transition-all"
                      style={{ width: `${freeDeliveryPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto px-5 divide-y b360-border">
                  {cart.map((item) => (
                    <div key={`${item.productId}-${item.variantId}`} className="py-4 flex gap-3.5">
                      <div className="w-16 h-20 rounded-lg overflow-hidden border b360-border shrink-0">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-semibold line-clamp-2">{item.name}</div>
                            <div className="text-[11px] b360-muted mt-0.5">
                              {item.size} · {item.colour}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.variantId)}
                            className="b360-muted hover:text-rose-600 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <div className="inline-flex items-center border b360-border rounded-md">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center b360-muted cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center b360-muted cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-xs font-semibold tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-5 border-t b360-border b360-surface space-y-3 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder={lang === 'ta' ? 'கூப்பன் (PATTU10)' : 'Coupon (PATTU10)'}
                        className="flex-1 px-3 py-2 rounded-lg border b360-border b360-bg uppercase font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        className="px-3.5 py-2 rounded-lg border b360-border b360-bg font-medium cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {coupons.filter((c) => c.active).slice(0, 3).map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleApplyCoupon(c.code)}
                          className="px-2 py-0.5 rounded-sm border b360-border b360-bg font-mono text-[10px] b360-muted hover:b360-primary-text cursor-pointer"
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                    {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}
                    {appliedCoupon && (
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                        Applied {appliedCoupon} (−{formatINR(discount)})
                      </p>
                    )}
                  </div>

                  <div className="space-y-1 tabular-nums pt-2 border-t b360-border">
                    <div className="flex justify-between b360-muted">
                      <span>Subtotal</span>
                      <span>{formatINR(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                        <span>Discount</span>
                        <span>−{formatINR(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between b360-muted">
                      <span>GST Tax</span>
                      <span>{formatINR(taxAmount)}</span>
                    </div>
                    <div className="flex justify-between b360-muted">
                      <span>Delivery</span>
                      <span>{deliveryCharge === 0 ? 'Free' : formatINR(deliveryCharge)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-semibold pt-2 border-t b360-border">
                      <span>Total</span>
                      <span>{formatINR(grandTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      setConfirmedOrder(null);
                      setSelectedAddressId(activeCustomer.addresses[0]?.id || '');
                      setCheckoutOpen(true);
                    }}
                    className="w-full py-3 rounded-lg b360-btn-primary text-xs font-semibold cursor-pointer"
                  >
                    Proceed to Checkout · {formatINR(grandTotal)}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-2xl border b360-border b360-bg b360-ink p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">
                {confirmedOrder ? 'Order Confirmed' : 'Express Checkout'}
              </h3>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="w-8 h-8 rounded-lg border b360-border flex items-center justify-center b360-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmedOrder ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-12 h-12 rounded-full b360-secondary-bg b360-primary-text flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <p className="text-xs b360-muted">
                  Order <strong className="font-mono b360-ink">{confirmedOrder.id}</strong> is now live in Store Admin &amp; Super Admin.
                </p>
                <div className="p-4 rounded-xl border b360-border b360-surface text-left text-xs space-y-1 tabular-nums">
                  <div className="flex justify-between">
                    <span className="b360-muted">Invoice</span>
                    <span className="font-mono">{confirmedOrder.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="b360-muted">Payment</span>
                    <span>{confirmedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-2 border-t b360-border">
                    <span>Grand Total</span>
                    <span>{formatINR(confirmedOrder.grandTotal)}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutOpen(false);
                      setInvoiceOrder(confirmedOrder);
                    }}
                    className="flex-1 py-2.5 rounded-lg b360-btn-primary text-xs font-medium cursor-pointer"
                  >
                    Download GST Invoice
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutOpen(false);
                      setAccountTab('orders');
                      setAccountOpen(true);
                    }}
                    className="flex-1 py-2.5 rounded-lg border b360-border text-xs font-medium cursor-pointer"
                  >
                    Track Order
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Delivery Address</span>
                    <button
                      type="button"
                      onClick={() => setAddingAddress((v) => !v)}
                      className="b360-primary-text font-medium cursor-pointer"
                    >
                      {addingAddress ? 'Cancel' : '+ Add Address'}
                    </button>
                  </div>

                  {addingAddress && (
                    <div className="p-3 rounded-xl border b360-border b360-surface space-y-2">
                      <input
                        type="text"
                        placeholder="Label (Home / Office)"
                        value={newAddr.label}
                        onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border b360-border b360-bg"
                      />
                      <input
                        type="text"
                        placeholder="Street Address"
                        value={newAddr.line1}
                        onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border b360-border b360-bg"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="City"
                          value={newAddr.city}
                          onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                          className="px-3 py-2 rounded-lg border b360-border b360-bg"
                        />
                        <input
                          type="text"
                          placeholder="Pincode"
                          value={newAddr.pincode}
                          onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                          className="px-3 py-2 rounded-lg border b360-border b360-bg font-mono"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!newAddr.line1.trim()) return;
                          addCustomerAddress({ ...newAddr, isDefault: true });
                          setAddingAddress(false);
                        }}
                        className="w-full py-2 rounded-lg b360-btn-primary font-medium cursor-pointer"
                      >
                        Save Address
                      </button>
                    </div>
                  )}

                  {activeCustomer.addresses.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedAddressId(a.id)}
                      className={`w-full text-left p-3 rounded-xl border cursor-pointer ${
                        a.id === selectedAddressId
                          ? 'border-[var(--b360-primary)] b360-surface'
                          : 'b360-border'
                      }`}
                    >
                      <div className="font-semibold">{a.label}</div>
                      <div className="text-[11px] b360-muted mt-0.5">
                        {a.line1}, {a.city}, {a.state} {a.pincode}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Payment Method</span>
                    <div className="flex gap-1">
                      {(['Razorpay', 'Cashfree'] as const).map((gw) => (
                        <button
                          key={gw}
                          type="button"
                          onClick={() => setGateway(gw)}
                          className={`px-2 py-0.5 rounded-sm text-[10px] border cursor-pointer ${
                            gateway === gw
                              ? 'border-[var(--b360-primary)] b360-secondary-bg b360-primary-text font-medium'
                              : 'b360-border b360-muted'
                          }`}
                        >
                          {gw}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Wallet', 'COD'] as const).map(
                      (m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setPaymentMethod(m)}
                          className={`py-2 px-2 rounded-lg border text-xs font-medium cursor-pointer ${
                            paymentMethod === m
                              ? 'border-[var(--b360-primary)] b360-secondary-bg b360-primary-text'
                              : 'b360-border b360-surface'
                          }`}
                        >
                          {m === 'COD' ? 'Cash on Delivery' : m}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  className="w-full py-3 rounded-lg b360-btn-primary text-xs font-semibold cursor-pointer tabular-nums"
                >
                  {paymentMethod === 'COD'
                    ? `Place COD Order · ${formatINR(grandTotal)}`
                    : `Pay ${formatINR(grandTotal)} via ${paymentMethod}`}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Account & Order Tracking Drawer */}
      {accountOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md h-full b360-bg b360-ink border-l b360-border flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b b360-border flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">My Account</h3>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                className="w-8 h-8 rounded-lg border b360-border flex items-center justify-center b360-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isCustomerSignedIn ? (
              <>
                <div className="px-5 pt-4 flex gap-2 border-b b360-border text-xs">
                  <button
                    type="button"
                    onClick={() => setAccountTab('orders')}
                    className={`pb-2.5 px-2 font-medium cursor-pointer ${
                      accountTab === 'orders'
                        ? 'b360-primary-text border-b-2 border-[var(--b360-primary)]'
                        : 'b360-muted'
                    }`}
                  >
                    Orders ({customerOrders.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountTab('profile')}
                    className={`pb-2.5 px-2 font-medium cursor-pointer ${
                      accountTab === 'profile'
                        ? 'b360-primary-text border-b-2 border-[var(--b360-primary)]'
                        : 'b360-muted'
                    }`}
                  >
                    Profile &amp; Addresses
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-3 text-xs">
                  {accountTab === 'orders' ? (
                    customerOrders.length === 0 ? (
                      <div className="py-12 text-center b360-muted space-y-2">
                        <Package className="w-7 h-7 mx-auto opacity-45" />
                        <p>No orders yet.</p>
                      </div>
                    ) : (
                      customerOrders.map((order) => {
                        const idx = TRACKING_STEPS.indexOf(order.status);
                        const isException = ['Cancelled', 'Return Requested', 'Refunded'].includes(
                          order.status
                        );
                        return (
                          <div
                            key={order.id}
                            className="p-3.5 rounded-xl border b360-border b360-surface space-y-2.5"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-mono font-semibold">{order.id}</div>
                                <div className="text-[11px] b360-muted">
                                  {order.channel === 'online' ? 'Online' : 'In-Store POS'}
                                </div>
                              </div>
                              <span className="font-semibold tabular-nums">
                                {formatINR(order.grandTotal)}
                              </span>
                            </div>

                            {!isException ? (
                              <div>
                                <div className="grid grid-cols-7 gap-1">
                                  {TRACKING_STEPS.map((st, sIdx) => (
                                    <div
                                      key={st}
                                      className={`h-1.5 rounded-full ${
                                        sIdx <= idx
                                          ? 'bg-[var(--b360-primary)]'
                                          : 'bg-zinc-200 dark:bg-zinc-700'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <div className="text-[10px] mt-1 font-semibold b360-primary-text">
                                  {order.status}
                                </div>
                              </div>
                            ) : (
                              <div className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                                {order.status}
                              </div>
                            )}

                            {order.returnDecision && order.returnDecision !== 'None' && (
                              <div className="p-2 rounded-lg b360-bg border b360-border text-[11px]">
                                <strong>Admin Decision:</strong> {order.returnDecision}
                                {order.resolutionNote && (
                                  <div className="b360-muted mt-0.5">{order.resolutionNote}</div>
                                )}
                              </div>
                            )}

                            {returnOrderId === order.id ? (
                              <div className="space-y-2">
                                <input
                                  type="text"
                                  value={returnReason}
                                  onChange={(e) => setReturnReason(e.target.value)}
                                  placeholder="Reason for return / exchange"
                                  className="w-full px-2.5 py-1.5 rounded-md border b360-border b360-bg text-[11px]"
                                />
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateOrderStatus(
                                        order.id,
                                        'Return Requested',
                                        returnReason.trim() || 'Requested return/exchange review',
                                        activeCustomer.name
                                      );
                                      setReturnOrderId(null);
                                      setReturnReason('');
                                    }}
                                    className="flex-1 py-1.5 rounded-md b360-btn-primary text-[11px] cursor-pointer"
                                  >
                                    Submit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setReturnOrderId(null)}
                                    className="px-3 py-1.5 rounded-md border b360-border text-[11px] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex justify-between pt-2 border-t b360-border text-[11px]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAccountOpen(false);
                                    setInvoiceOrder(order);
                                  }}
                                  className="inline-flex items-center gap-1 b360-primary-text font-medium cursor-pointer"
                                >
                                  <FileText className="w-3.5 h-3.5" /> Invoice
                                </button>
                                {order.status === 'Delivered' &&
                                  (!order.returnDecision || order.returnDecision === 'None') && (
                                    <button
                                      type="button"
                                      onClick={() => setReturnOrderId(order.id)}
                                      className="b360-muted underline cursor-pointer"
                                    >
                                      Return / Exchange
                                    </button>
                                  )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 rounded-xl border b360-border b360-surface flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-sm">{activeCustomer.name}</div>
                          <div className="b360-muted font-mono">+91 {activeCustomer.mobile}</div>
                          <div className="b360-muted">{activeCustomer.email}</div>
                        </div>
                        <button
                          type="button"
                          onClick={signOutCustomer}
                          className="p-2 rounded-lg border b360-border text-rose-600 cursor-pointer"
                          aria-label="Sign out"
                        >
                          <LogOut className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        <div className="font-semibold">Saved Addresses</div>
                        {activeCustomer.addresses.map((a) => (
                          <div key={a.id} className="p-3 rounded-xl border b360-border b360-surface">
                            <div className="font-medium">{a.label}</div>
                            <div className="text-[11px] b360-muted mt-0.5">
                              {a.line1}, {a.city}, {a.state} {a.pincode}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="p-5 space-y-3 text-xs">
                <p className="b360-muted">Sign in with your mobile OTP to view &amp; track orders.</p>
                <input
                  type="tel"
                  placeholder="10-digit Mobile Number"
                  value={authForm.mobile}
                  onChange={(e) => setAuthForm({ ...authForm, mobile: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border b360-border b360-surface font-mono"
                />
                {authForm.otpSent ? (
                  <>
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={authForm.otp}
                      onChange={(e) => setAuthForm({ ...authForm, otp: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg border b360-border b360-surface font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        signInCustomer({ mobile: authForm.mobile });
                        setAuthForm((f) => ({ ...f, otpSent: false, otp: '' }));
                      }}
                      className="w-full py-2.5 rounded-lg b360-btn-primary font-medium cursor-pointer"
                    >
                      Verify OTP &amp; Sign In
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthForm({ ...authForm, otpSent: true, otp: '482910' });
                      notify('OTP 482910 sent');
                    }}
                    className="w-full py-2.5 rounded-lg b360-btn-primary font-medium cursor-pointer"
                  >
                    Send OTP
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
