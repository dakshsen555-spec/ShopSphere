import mongoose from 'mongoose';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';
import Inquiry from './models/Inquiry.js';

const DEMO_IDS = {
  customer: new mongoose.Types.ObjectId('65f000000000000000000001'),
  retailer: new mongoose.Types.ObjectId('65f000000000000000000002'),
  wholesaler: new mongoose.Types.ObjectId('65f000000000000000000003')
};

export async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  const [customer, retailer, wholesaler] = await User.create([
    {
      _id: DEMO_IDS.customer,
      name: 'Aarav Sharma',
      email: 'shopsphere.customer@gmail.com',
      password: 'password123',
      role: 'customer',
      phone: '+91 98765 43210',
      address: {
        street: '42 Indiranagar 100ft Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038'
      }
    },
    {
      _id: DEMO_IDS.retailer,
      name: 'Priya Nair',
      email: 'shopsphere.retailer@gmail.com',
      password: 'password123',
      role: 'retailer',
      businessName: 'Apex Retail Hub',
      phone: '+91 98220 11223',
      address: {
        street: '18 MG Road Commercial Complex',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001'
      }
    },
    {
      _id: DEMO_IDS.wholesaler,
      name: 'Vikram Malhotra',
      email: 'shopsphere.wholesaler@gmail.com',
      password: 'password123',
      role: 'wholesaler',
      businessName: 'Global Supply Distributors',
      phone: '+91 99110 77889',
      address: {
        street: 'Plot 9, Okhla Industrial Phase II',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110020'
      }
    }
  ]);

  const retailProducts = await Product.create([
    {
      title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
      description:
        'Industry-leading active noise cancellation with 8 microphones, 30-hour battery life, multipoint Bluetooth connectivity, and ultra-comfortable soft fit leather.',
      brand: 'Sony',
      category: 'Electronics',
      price: 26990,
      mrp: 34990,
      stock: 18,
      images: [
        'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80'
      ],
      specs: [
        { label: 'Battery Life', value: 'Up to 30 Hours' },
        { label: 'Connectivity', value: 'Bluetooth 5.2, 3.5mm Jack' },
        { label: 'Driver Unit', value: '30mm Carbon Fiber' },
        { label: 'Weight', value: '250g' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: true,
      rating: 4.8,
      numReviews: 2,
      reviews: [
        {
          user: customer._id,
          userName: 'Aarav Sharma',
          rating: 5,
          title: 'Unmatched ANC for daily commute',
          comment: 'Crystal clear calls and blocks out traffic noise effortlessly.'
        },
        {
          user: wholesaler._id,
          userName: 'Vikram Malhotra',
          rating: 5,
          title: 'Worth every rupee',
          comment: 'Super lightweight and charges in minutes with USB-C PD.'
        }
      ]
    },
    {
      title: 'Apple iPhone 15 Pro (256 GB) - Natural Titanium',
      description:
        'Forged in aerospace-grade titanium with the A17 Pro chip, customizable Action button, and a pro camera system with 5x Telephoto.',
      brand: 'Apple',
      category: 'Mobiles',
      price: 127900,
      mrp: 134900,
      stock: 12,
      images: [
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&q=80',
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80'
      ],
      specs: [
        { label: 'Display', value: '6.1-inch Super Retina XDR 120Hz' },
        { label: 'Processor', value: 'A17 Pro 6-core GPU' },
        { label: 'Storage', value: '256 GB NVMe' },
        { label: 'Camera', value: '48MP Main + 12MP Ultra Wide' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: true,
      rating: 4.9,
      numReviews: 1,
      reviews: [
        {
          user: customer._id,
          userName: 'Aarav Sharma',
          rating: 5,
          title: 'Titanium build feels incredible',
          comment: 'Fast delivery with OTP verification. Camera quality is unreal.'
        }
      ]
    },
    {
      title: 'Samsung Galaxy S24 Ultra 5G (Titanium Gray, 256 GB)',
      description:
        'Galaxy AI built-in with integrated S Pen, 200MP quad telephoto camera, Gorilla Armor display, and Snapdragon 8 Gen 3 performance.',
      brand: 'Samsung',
      category: 'Mobiles',
      price: 119999,
      mrp: 134999,
      stock: 15,
      images: [
        'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&q=80',
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80'
      ],
      specs: [
        { label: 'Display', value: '6.8-inch QHD+ Dynamic AMOLED 2X' },
        { label: 'Camera', value: '200MP + 50MP + 12MP + 10MP' },
        { label: 'Battery', value: '5000 mAh' },
        { label: 'Stylus', value: 'Built-in S Pen' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: false,
      rating: 4.7,
      numReviews: 1,
      reviews: [
        {
          user: customer._id,
          userName: 'Aarav Sharma',
          rating: 5,
          title: 'Anti-reflective screen is a game changer',
          comment: 'Outdoor visibility is better than any other phone.'
        }
      ]
    },
    {
      title: 'MacBook Air 15-inch M3 Chip (16GB RAM, 512GB SSD)',
      description:
        'Supercharged by the Apple M3 chip with a spacious Liquid Retina display, fanless silent design, and up to 18 hours of battery life.',
      brand: 'Apple',
      category: 'Electronics',
      price: 139900,
      mrp: 154900,
      stock: 9,
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
        'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80'
      ],
      specs: [
        { label: 'Chip', value: 'Apple M3 8-Core CPU / 10-Core GPU' },
        { label: 'Memory', value: '16GB Unified Memory' },
        { label: 'Storage', value: '512GB SSD' },
        { label: 'Weight', value: '1.51 kg' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: true,
      rating: 4.9,
      numReviews: 1,
      reviews: [
        {
          user: customer._id,
          userName: 'Aarav Sharma',
          rating: 5,
          title: 'Powerhouse for dev work',
          comment: 'Zero fan noise and lasts two full workdays on a charge.'
        }
      ]
    },
    {
      title: 'Nike Air Zoom Pegasus 41 Running Shoes',
      description:
        'Responsive cushioning in the Pegasus provides an energized ride for everyday road running with ReactX foam and dual Air Zoom units.',
      brand: 'Nike',
      category: 'Sports',
      price: 8995,
      mrp: 11895,
      stock: 34,
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
        'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&q=80'
      ],
      specs: [
        { label: 'Midsole', value: 'ReactX Foam + Dual Air Zoom' },
        { label: 'Upper', value: 'Engineered Breathable Mesh' },
        { label: 'Drop', value: '10mm' },
        { label: 'Surface', value: 'Road / Track' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: true,
      rating: 4.6,
      numReviews: 1,
      reviews: [
        {
          user: customer._id,
          userName: 'Aarav Sharma',
          rating: 5,
          title: 'Great bounce and heel lockdown',
          comment: 'True to size and super breathable.'
        }
      ]
    },
    {
      title: 'Urban Classic Slim-Fit Denim Jacket',
      description:
        'Premium 12oz washed cotton denim jacket with metal shank buttons, twin chest flap pockets, and comfortable stretch.',
      brand: 'Levi Strauss',
      category: 'Fashion',
      price: 2799,
      mrp: 4999,
      stock: 42,
      images: [
        'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80',
        'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=800&q=80'
      ],
      specs: [
        { label: 'Material', value: '98% Cotton, 2% Elastane' },
        { label: 'Fit', value: 'Regular / Slim' },
        { label: 'Wash', value: 'Mid Indigo Vintage' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: false,
      rating: 4.4,
      numReviews: 1,
      reviews: [
        {
          user: customer._id,
          userName: 'Aarav Sharma',
          rating: 4,
          title: 'Solid stitching and fit',
          comment: 'Goes well with tees and hoodies.'
        }
      ]
    },
    {
      title: 'Philips Digital Air Fryer HD9252/90 (4.1L, Rapid Air)',
      description:
        'Fry with up to 90% less fat using Rapid Air technology. Features 7 presets, touch screen display, and keep-warm function.',
      brand: 'Philips',
      category: 'Appliances',
      price: 7499,
      mrp: 10995,
      stock: 22,
      images: [
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80'
      ],
      specs: [
        { label: 'Capacity', value: '4.1 Liters' },
        { label: 'Power', value: '1400W' },
        { label: 'Controls', value: 'Digital Touch with 7 Presets' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: true,
      rating: 4.7,
      numReviews: 1,
      reviews: [
        {
          user: customer._id,
          userName: 'Aarav Sharma',
          rating: 5,
          title: 'Crispy results without oil',
          comment: 'Easy to clean dishwasher-safe basket.'
        }
      ]
    },
    {
      title: 'Minimalist Ceramic Pour-Over Coffee Set & Kettle',
      description:
        'Hand-glazed matte stoneware pour-over dripper with 600ml server and precision gooseneck kettle for café-grade brewing at home.',
      brand: 'BrewCraft',
      category: 'Home & Kitchen',
      price: 2499,
      mrp: 3999,
      stock: 29,
      images: [
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80',
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80'
      ],
      specs: [
        { label: 'Material', value: 'Lead-free Stoneware & 304 Steel' },
        { label: 'Capacity', value: '600ml' },
        { label: 'Included', value: 'Dripper, Carafe, 50 Paper Filters' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: false,
      rating: 4.5,
      numReviews: 0,
      reviews: []
    },
    {
      title: 'La Roche-Posay Anthelios Invisible Fluid SPF 50+',
      description:
        'Ultra-lightweight broad-spectrum UVA/UVB facial sunscreen with zero white cast, water resistance, and dermatologist-tested formula.',
      brand: 'La Roche-Posay',
      category: 'Beauty',
      price: 1650,
      mrp: 2100,
      stock: 50,
      images: [
        'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80',
        'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80'
      ],
      specs: [
        { label: 'Volume', value: '50 ml' },
        { label: 'SPF', value: '50+ PA++++' },
        { label: 'Skin Type', value: 'All Skin Types, Sensitive' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: false,
      rating: 4.8,
      numReviews: 0,
      reviews: []
    },
    {
      title: 'Garmin Forerunner 265 AMOLED GPS Smartwatch',
      description:
        'Vibrant AMOLED touchscreen running watch with training readiness, HRV status, dual-frequency GPS, and 13-day battery life.',
      brand: 'Garmin',
      category: 'Electronics',
      price: 41990,
      mrp: 49990,
      stock: 11,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80'
      ],
      specs: [
        { label: 'Display', value: '1.3-inch AMOLED' },
        { label: 'Battery', value: 'Up to 13 Days' },
        { label: 'Water Rating', value: '5 ATM' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: true,
      rating: 4.7,
      numReviews: 0,
      reviews: []
    },
    {
      title: 'Ray-Ban Aviator Classic Polarized Sunglasses',
      description:
        'Iconic gold-frame aviator sunglasses with crystal green G-15 polarized lenses offering 100% UV protection.',
      brand: 'Ray-Ban',
      category: 'Fashion',
      price: 7890,
      mrp: 10990,
      stock: 20,
      images: [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80',
        'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80'
      ],
      specs: [
        { label: 'Frame', value: 'Polished Arista Gold Metal' },
        { label: 'Lens', value: 'Polarized G-15 Green' },
        { label: 'Size', value: '58mm Standard' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: false,
      rating: 4.6,
      numReviews: 0,
      reviews: []
    },
    {
      title: 'Dyson V12 Detect Slim Cordless Vacuum Cleaner',
      description:
        'Laser-illuminated dust detection, piezo sensor that counts particles, and powerful Hyperdymium motor for deep home cleaning.',
      brand: 'Dyson',
      category: 'Appliances',
      price: 47900,
      mrp: 55900,
      stock: 7,
      images: [
        'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&q=80'
      ],
      specs: [
        { label: 'Suction', value: '150 AW' },
        { label: 'Run Time', value: 'Up to 60 Minutes' },
        { label: 'Weight', value: '2.2 kg' }
      ],
      seller: retailer._id,
      listingType: 'retail',
      isDeal: false,
      rating: 4.8,
      numReviews: 0,
      reviews: []
    }
  ]);

  const wholesaleProducts = await Product.create([
    {
      title: 'Bulk Lot: Wireless ANC Headphones (Case of 10 Units)',
      description:
        'Factory-sealed wholesale carton of 10 wireless noise-cancelling headphones with full retail warranty cards and EAN barcodes.',
      brand: 'Sony',
      category: 'Electronics',
      price: 19500,
      mrp: 34990,
      stock: 120,
      moq: 5,
      images: ['https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80'],
      specs: [
        { label: 'MOQ', value: '5 Units' },
        { label: 'Margin Potential', value: '38% Retail Markup' },
        { label: 'Packaging', value: 'Master Carton Sealed' }
      ],
      seller: wholesaler._id,
      listingType: 'wholesale',
      rating: 4.9,
      numReviews: 0,
      reviews: []
    },
    {
      title: 'Wholesale Pallet: Running Shoes Assorted Sizes (MOQ 10)',
      description:
        'Direct distributor stock of high-demand road running shoes in UK 7–11 size runs for retail storefronts.',
      brand: 'Nike',
      category: 'Sports',
      price: 5800,
      mrp: 11895,
      stock: 250,
      moq: 10,
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80'],
      specs: [
        { label: 'MOQ', value: '10 Pairs' },
        { label: 'Size Ratio', value: 'Assorted UK 7-11' },
        { label: 'Dispatch', value: '24-Hour Warehouse Dispatch' }
      ],
      seller: wholesaler._id,
      listingType: 'wholesale',
      rating: 4.7,
      numReviews: 0,
      reviews: []
    },
    {
      title: 'B2B Lot: Digital Air Fryers 4.1L (MOQ 6 Units)',
      description:
        'High-turnover kitchen appliance bulk pack with BIS certification and 2-year manufacturer service support.',
      brand: 'Philips',
      category: 'Appliances',
      price: 5200,
      mrp: 10995,
      stock: 80,
      moq: 6,
      images: ['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80'],
      specs: [
        { label: 'MOQ', value: '6 Units' },
        { label: 'GST Invoice', value: '100% Input Credit Eligible' }
      ],
      seller: wholesaler._id,
      listingType: 'wholesale',
      rating: 4.8,
      numReviews: 0,
      reviews: []
    },
    {
      title: 'Wholesale Bundle: Classic Denim Jackets (MOQ 12)',
      description:
        'Pre-packed S, M, L, XL assortment of washed indigo denim jackets ready for retail rack display.',
      brand: 'Levi Strauss',
      category: 'Fashion',
      price: 1650,
      mrp: 4999,
      stock: 300,
      moq: 12,
      images: ['https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80'],
      specs: [
        { label: 'MOQ', value: '12 Pieces' },
        { label: 'Sizes', value: 'S (2), M (4), L (4), XL (2)' }
      ],
      seller: wholesaler._id,
      listingType: 'wholesale',
      rating: 4.6,
      numReviews: 0,
      reviews: []
    }
  ]);

  await Order.create([
    {
      orderNumber: 'SS-482910',
      buyer: customer._id,
      buyerRole: 'customer',
      items: [
        {
          product: retailProducts[0]._id,
          seller: retailer._id,
          title: retailProducts[0].title,
          image: retailProducts[0].images[0],
          price: retailProducts[0].price,
          quantity: 1
        }
      ],
      shippingAddress: {
        fullName: 'Aarav Sharma',
        phone: '+91 98765 43210',
        street: '42 Indiranagar 100ft Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038'
      },
      paymentMethod: 'stripe',
      paymentStatus: 'Paid',
      subtotal: retailProducts[0].price,
      deliveryFee: 0,
      totalAmount: retailProducts[0].price,
      status: 'Out for Delivery',
      trackingHistory: [
        { status: 'Placed', note: 'Order placed via Stripe Checkout' },
        { status: 'Confirmed', note: 'Confirmed by Apex Retail Hub' },
        { status: 'Packed', note: 'Quality checked and packed' },
        { status: 'Shipped', note: 'Dispatched via BlueDart Express' },
        { status: 'Out for Delivery', note: 'Courier is on the way to Indiranagar' }
      ],
      deliveryOtp: '4829',
      otpVerified: false
    },
    {
      orderNumber: 'SS-319044',
      buyer: retailer._id,
      buyerRole: 'retailer',
      items: [
        {
          product: wholesaleProducts[0]._id,
          seller: wholesaler._id,
          title: wholesaleProducts[0].title,
          image: wholesaleProducts[0].images[0],
          price: wholesaleProducts[0].price,
          quantity: 5
        }
      ],
      shippingAddress: {
        fullName: 'Priya Nair (Apex Retail Hub)',
        phone: '+91 98220 11223',
        street: '18 MG Road Commercial Complex',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001'
      },
      paymentMethod: 'stripe',
      paymentStatus: 'Paid',
      subtotal: wholesaleProducts[0].price * 5,
      deliveryFee: 0,
      totalAmount: wholesaleProducts[0].price * 5,
      status: 'Shipped',
      trackingHistory: [
        { status: 'Placed', note: 'B2B wholesale order placed' },
        { status: 'Confirmed', note: 'Confirmed by Global Supply Distributors' },
        { status: 'Packed', note: 'Palletized and labeled' },
        { status: 'Shipped', note: 'In transit from Delhi hub' }
      ],
      deliveryOtp: '7351',
      otpVerified: false
    }
  ]);

  await Inquiry.create([
    {
      product: retailProducts[0]._id,
      buyer: customer._id,
      seller: retailer._id,
      subject: 'Warranty & GST Invoice',
      message: 'Does this come with an official 1-year Sony India warranty and GST invoice?',
      reply: 'Yes! Every unit includes an official 1-year Sony India warranty card and a downloadable GST tax invoice.',
      status: 'Answered',
      repliedAt: new Date()
    },
    {
      product: retailProducts[1]._id,
      buyer: customer._id,
      seller: retailer._id,
      subject: 'Sealed box verification',
      message: 'Is the iPhone 15 Pro Indian retail unit with sealed box and OTP delivery?',
      reply: '',
      status: 'Open'
    },
    {
      product: wholesaleProducts[0]._id,
      buyer: retailer._id,
      seller: wholesaler._id,
      subject: 'Dispatch lead time for 10 units',
      message: 'Can you dispatch 10 units to Pune within 24 hours if ordered today?',
      reply: '',
      status: 'Open'
    }
  ]);

  console.log('Seeded ShopSphere demo users, catalog, orders, and inquiries');
}
