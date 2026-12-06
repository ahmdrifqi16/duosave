import {
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Film,
  HeartPulse,
  Package,
  PiggyBank,
  Home,
  ArrowLeftRight,
  Target,
  PieChart,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Beranda', icon: Home, end: true },
  { to: '/transaksi', label: 'Transaksi', icon: ArrowLeftRight },
  { to: '/target', label: 'Target', icon: Target },
  { to: '/ringkasan', label: 'Ringkasan', icon: PieChart },
];

export const EXPENSE_CATEGORIES = [
  'Makan & Minum',
  'Transport',
  'Belanja',
  'Tagihan',
  'Hiburan',
  'Kesehatan',
  'Lainnya',
];

export const SAVING_CATEGORIES = ['Tabungan'];

export const CATEGORY_META = {
  'Makan & Minum': {
    icon: Utensils,
    bgClass: 'bg-orange-50',
    textClass: 'text-orange-600',
    chartColor: '#EA6A47',
  },
  Transport: {
    icon: Car,
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-600',
    chartColor: '#5B6AD0',
  },
  Belanja: {
    icon: ShoppingBag,
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-600',
    chartColor: '#D9931E',
  },
  Tagihan: {
    icon: Receipt,
    bgClass: 'bg-teal-50',
    textClass: 'text-teal-600',
    chartColor: '#1D9489',
  },
  Hiburan: {
    icon: Film,
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-600',
    chartColor: '#7E60BF',
  },
  Kesehatan: {
    icon: HeartPulse,
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-600',
    chartColor: '#D95B72',
  },
  Lainnya: {
    icon: Package,
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-600',
    chartColor: '#64748B',
  },
  Tabungan: {
    icon: PiggyBank,
    bgClass: 'bg-brand-100',
    textClass: 'text-brand-700',
    chartColor: '#1A7A5A',
  },
};

export const ACTORS = [
  {
    value: 'Aku',
    label: 'Aku',
    initial: 'A',
    avatarBg: 'bg-brand-600',
    avatarText: 'text-white',
    chipBg: 'bg-brand-100',
    chipText: 'text-brand-900',
  },
  {
    value: 'Pasangan',
    label: 'Pasangan',
    initial: 'P',
    avatarBg: 'bg-amber-600',
    avatarText: 'text-white',
    chipBg: 'bg-amber-100',
    chipText: 'text-amber-900',
  },
];

export const getActorMeta = (name) =>
  ACTORS.find((actor) => actor.value === name) || ACTORS[0];
