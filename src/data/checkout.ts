import {
  Banknote,
  CreditCard,
  Smartphone
} from 'lucide-react';

export const NAVBAR_LINKS = [
  { label: 'Shop All', href: '#', active: false },
  { label: 'Shop by Benefits', href: '#', active: false },
  { label: 'Shop by Categories', href: '#', active: false },
  { label: 'New Launches', href: '#', active: false },
];

export const ORDER_ITEMS = [
  {
    id: 'item-1',
    name: 'Lenovo Legion R27qe Gen 2',
    price: 16421.00,
    quantity: 1,
    type: 'black',
    image: 'https://m.media-amazon.com/images/I/713+epP-MnL._SX160_QL100_AC_SCLZZZZZZZ_.jpg',
  },
  {
    id: 'item-2',
    name: 'Elgato Wave Shock Mount',
    price: 230.00,
    quantity: 1,
    type: 'silver',
    image: 'https://m.media-amazon.com/images/I/51qfVBdYUoL._SX160_QL100_AC_SCLZZZZZZZ_.jpg',
  },
];

export const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    type: 'cod',
  },
  {
    id: 'online',
    label: 'Online Payment (Credit/Debit Card)',
    type: 'online',
  },
];

export const ORDER_SUMMARY = [
  { label: 'Code Promo', value: '- ₹ 15.00' },
  { label: 'Delivery Service', value: '₹ 15.00' },
  { label: 'Vat (0%)', value: '₹ 0.00' },
];

export const SIDEBAR_METHODS = [
  { id: 'cards', label: 'Cards', icon: 'CreditCard' },
  { id: 'google', label: 'Google Pay', icon: 'Google' },
];

export const SUPPORTED_CARDS = [
  { name: 'Visa', logo: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/visa_ghsyld.png' },
  { name: 'Mastercard', logo: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/mastercard_pqdytz.png' },
  { name: 'American Express', logo: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/amex_goevs5.png' },
  { name: 'RuPay', logo: 'https://res.cloudinary.com/dwsmks0k8/image/upload/q_auto/f_auto/v1778006272/rupay_qk9abj.png' },
];
