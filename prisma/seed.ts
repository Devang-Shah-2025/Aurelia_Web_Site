import { PrismaClient, UserRole, OrderStatus, PaymentStatus, PaymentProvider, AppointmentStatus, AppointmentType, CustomRequestStatus, NotificationType, GoldRateSource } from '@prisma/client';
import argon2 from 'argon2';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================
  // CLEAN UP (in correct order due to foreign keys)
  // ============================================
  console.log('🧹 Cleaning existing data...');
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.floorPlanItem.deleteMany();
  await prisma.floorPlan.deleteMany();
  await prisma.showroomHotspot.deleteMany();
  await prisma.showroomZone.deleteMany();
  await prisma.savedDesign.deleteMany();
  await prisma.customRequestMessage.deleteMany();
  await prisma.customRequest.deleteMany();
  await prisma.staffSchedule.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.reviewVote.deleteMany();
  await prisma.review.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.refund.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderStatusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.productGemstone.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product3DModel.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.gemstone.deleteMany();
  await prisma.goldRate.deleteMany();
  await prisma.silverRate.deleteMany();
  await prisma.loyaltyTransaction.deleteMany();
  await prisma.loyaltyAccount.deleteMany();
  await prisma.blogPostProduct.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.homepageBanner.deleteMany();
  await prisma.store.deleteMany();
  await prisma.address.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemConfig.deleteMany();

  // ============================================
  // SYSTEM CONFIG
  // ============================================
  console.log('⚙️ Creating system config...');
  await prisma.systemConfig.createMany({
    data: [
      { key: 'site.name', value: 'AURELIA JEWELS', description: 'Site name', isPublic: true },
      { key: 'site.tagline', value: 'Timeless Elegance, Crafted Forever', description: 'Site tagline', isPublic: true },
      { key: 'site.currency', value: { primary: 'INR', supported: ['INR', 'USD', 'EUR', 'GBP'] }, description: 'Currency config', isPublic: true },
      { key: 'site.languages', value: ['en', 'hi', 'gu'], description: 'Supported languages', isPublic: true },
      { key: 'site.defaultLanguage', value: 'en', description: 'Default language', isPublic: true },
      { key: 'gold.rates.api.enabled', value: true, description: 'Enable gold rate API', isPublic: false },
      { key: 'gold.rates.api.provider', value: 'ibja', description: 'Gold rate API provider', isPublic: false },
      { key: 'shipping.freeThreshold', value: 50000, description: 'Free shipping threshold (INR)', isPublic: true },
      { key: 'shipping.baseRate', value: 500, description: 'Base shipping rate (INR)', isPublic: true },
      { key: 'tax.gst.rate', value: 3, description: 'GST rate for jewellery (%)', isPublic: true },
      { key: 'making.charges.default', value: 500, description: 'Default making charges per gram (INR)', isPublic: true },
      { key: 'loyalty.pointsPerRupee', value: 1, description: 'Loyalty points per INR spent', isPublic: true },
      { key: 'loyalty.redemptionRate', value: 100, description: 'Points per INR redemption', isPublic: true },
      { key: 'appointment.slotDuration', value: 60, description: 'Default appointment slot duration (minutes)', isPublic: false },
      { key: 'appointment.advanceBookingDays', value: 60, description: 'Max days in advance for booking', isPublic: true },
    ],
  });

  // ============================================
  // USERS
  // ============================================
  console.log('👥 Creating users...');
  const passwordHash = await argon2.hash('Aurelia@2024!');

  const superAdmin = await prisma.user.create({
    data: {
      email: 'admin@aureliajewels.com',
      name: 'Super Admin',
      phone: '+919876543210',
      phoneVerified: new Date(),
      passwordHash,
      role: UserRole.SUPER_ADMIN,
      emailVerified: new Date(),
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'manager@aureliajewels.com',
      name: 'Store Manager',
      phone: '+919876543211',
      phoneVerified: new Date(),
      passwordHash,
      role: UserRole.ADMIN,
      emailVerified: new Date(),
    },
  });

  const staff = await prisma.user.create({
    data: {
      email: 'staff@aureliajewels.com',
      name: 'Sales Associate',
      phone: '+919876543212',
      phoneVerified: new Date(),
      passwordHash,
      role: UserRole.STAFF,
      emailVerified: new Date(),
    },
  });

  const designer = await prisma.user.create({
    data: {
      email: 'designer@aureliajewels.com',
      name: 'Priya Sharma',
      phone: '+919876543213',
      phoneVerified: new Date(),
      passwordHash,
      role: UserRole.STAFF,
      emailVerified: new Date(),
    },
  });

  // Create 20 customers
  const customers: any[] = [];
  for (let i = 0; i < 20; i++) {
    const customer = await prisma.user.create({
      data: {
        email: `customer${i + 1}@example.com`,
        name: faker.person.fullName(),
        phone: `+919${faker.string.numeric(9)}`,
        phoneVerified: faker.datatype.boolean() ? new Date() : null,
        passwordHash,
        role: UserRole.CUSTOMER,
        emailVerified: faker.datatype.boolean() ? new Date() : null,
        createdAt: faker.date.past({ years: 2 }),
      },
    });
    customers.push(customer);
  }

  // Create loyalty accounts for all users
  const allUsers = [superAdmin, admin, staff, designer, ...customers];
  for (const user of allUsers) {
    const tier = user.role === UserRole.CUSTOMER 
      ? faker.helpers.weightedArrayElement([
          { value: 'BRONZE', weight: 40 },
          { value: 'SILVER', weight: 30 },
          { value: 'GOLD', weight: 20 },
          { value: 'PLATINUM', weight: 8 },
          { value: 'DIAMOND', weight: 2 },
        ])
      : 'BRONZE';
    
    const points = tier === 'BRONZE' ? faker.number.int({ min: 0, max: 999 })
      : tier === 'SILVER' ? faker.number.int({ min: 1000, max: 4999 })
      : tier === 'GOLD' ? faker.number.int({ min: 5000, max: 19999 })
      : tier === 'PLATINUM' ? faker.number.int({ min: 20000, max: 49999 })
      : faker.number.int({ min: 50000, max: 100000 });

    await prisma.loyaltyAccount.create({
      data: {
        userId: user.id,
        tier,
        pointsBalance: points,
        lifetimePoints: points + faker.number.int({ min: 0, max: 5000 }),
        tierProgress: points % 1000,
        lastActivityAt: faker.date.recent({ days: 30 }),
      },
    });
  }

  // ============================================
  // ADDRESSES
  // ============================================
  console.log('📍 Creating addresses...');
  const indianCities = [
    { city: 'Mumbai', state: 'Maharashtra', pincode: '400001', lat: 19.0760, lng: 72.8777 },
    { city: 'Delhi', state: 'Delhi', pincode: '110001', lat: 28.7041, lng: 77.1025 },
    { city: 'Bangalore', state: 'Karnataka', pincode: '560001', lat: 12.9716, lng: 77.5946 },
    { city: 'Hyderabad', state: 'Telangana', pincode: '500001', lat: 17.3850, lng: 78.4867 },
    { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', lat: 13.0827, lng: 80.2707 },
    { city: 'Kolkata', state: 'West Bengal', pincode: '700001', lat: 22.5726, lng: 88.3639 },
    { city: 'Pune', state: 'Maharashtra', pincode: '411001', lat: 18.5204, lng: 73.8567 },
    { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001', lat: 23.0225, lng: 72.5714 },
    { city: 'Jaipur', state: 'Rajasthan', pincode: '302001', lat: 26.9124, lng: 75.7873 },
    { city: 'Surat', state: 'Gujarat', pincode: '395001', lat: 21.1702, lng: 72.8311 },
  ];

  for (const customer of customers) {
    const numAddresses = faker.number.int({ min: 1, max: 3 });
    for (let i = 0; i < numAddresses; i++) {
      const cityData = faker.helpers.arrayElement(indianCities);
      await prisma.address.create({
        data: {
          userId: customer.id,
          type: i === 0 ? 'HOME' : faker.helpers.arrayElement(['WORK', 'OTHER']),
          isDefault: i === 0,
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          addressLine1: faker.location.streetAddress(),
          addressLine2: faker.datatype.boolean() ? faker.location.secondaryAddress() : null,
          city: cityData.city,
          state: cityData.state,
          postalCode: cityData.pincode,
          country: 'IN',
          phone: `+919${faker.string.numeric(9)}`,
          landmark: faker.datatype.boolean() ? faker.location.nearbyGPSCoordinate().toString() : null,
          latitude: cityData.lat + faker.number.float({ min: -0.05, max: 0.05 }),
          longitude: cityData.lng + faker.number.float({ min: -0.05, max: 0.05 }),
        },
      });
    }
  }

  // ============================================
  // STORES
  // ============================================
  console.log('🏪 Creating stores...');
  const stores = await Promise.all([
    prisma.store.create({
      data: {
        name: 'AURELIA JEWELS - Flagship',
        code: 'AUR-FLAG-001',
        addressLine1: 'Ground Floor, Luxuria Mall',
        addressLine2: 'Bandra Kurla Complex',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400051',
        country: 'IN',
        phone: '+912267890123',
        email: 'flagship@aureliajewels.com',
        latitude: 19.0596,
        longitude: 72.8656,
        openingHours: {
          mon: { open: '10:00', close: '21:00', closed: false },
          tue: { open: '10:00', close: '21:00', closed: false },
          wed: { open: '10:00', close: '21:00', closed: false },
          thu: { open: '10:00', close: '21:00', closed: false },
          fri: { open: '10:00', close: '21:00', closed: false },
          sat: { open: '10:00', close: '21:00', closed: false },
          sun: { open: '11:00', close: '20:00', closed: false },
        },
        amenities: ['parking', 'valet', 'wifi', 'cafe', 'repair', 'custom_design', 'gold_testing', 'vip_lounge', 'private_consultation'],
        images: [
          'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
          'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
        ],
        isActive: true,
        isFlagship: true,
      },
    }),
    prisma.store.create({
      data: {
        name: 'AURELIA JEWELS - DLF Emporio',
        code: 'AUR-DLF-002',
        addressLine1: 'Level 1, DLF Emporio',
        addressLine2: 'Vasant Kunj',
        city: 'Delhi',
        state: 'Delhi',
        postalCode: '110070',
        country: 'IN',
        phone: '+911145678901',
        email: 'delhi@aureliajewels.com',
        latitude: 28.5245,
        longitude: 77.1855,
        openingHours: {
          mon: { open: '10:00', close: '21:00', closed: false },
          tue: { open: '10:00', close: '21:00', closed: false },
          wed: { open: '10:00', close: '21:00', closed: false },
          thu: { open: '10:00', close: '21:00', closed: false },
          fri: { open: '10:00', close: '21:00', closed: false },
          sat: { open: '10:00', close: '21:00', closed: false },
          sun: { open: '11:00', close: '20:00', closed: false },
        },
        amenities: ['parking', 'wifi', 'repair', 'custom_design', 'gold_testing'],
        images: [
          'https://images.unsplash.com/photo-1599643478518-17488fbbcd72?w=1200',
        ],
        isActive: true,
        isFlagship: false,
      },
    }),
    prisma.store.create({
      data: {
        name: 'AURELIA JEWELS - Phoenix Marketcity',
        code: 'AUR-PHX-003',
        addressLine1: '2nd Floor, Phoenix Marketcity',
        addressLine2: 'Whitefield',
        city: 'Bangalore',
        state: 'Karnataka',
        postalCode: '560066',
        country: 'IN',
        phone: '+918067890123',
        email: 'bangalore@aureliajewels.com',
        latitude: 12.9698,
        longitude: 77.7499,
        openingHours: {
          mon: { open: '10:00', close: '21:00', closed: false },
          tue: { open: '10:00', close: '21:00', closed: false },
          wed: { open: '10:00', close: '21:00', closed: false },
          thu: { open: '10:00', close: '21:00', closed: false },
          fri: { open: '10:00', close: '21:00', closed: false },
          sat: { open: '10:00', close: '21:00', closed: false },
          sun: { open: '11:00', close: '20:00', closed: false },
        },
        amenities: ['parking', 'wifi', 'cafe', 'repair', 'custom_design'],
        images: [],
        isActive: true,
        isFlagship: false,
      },
    }),
  ]);

  // ============================================
  // CATEGORIES
  // ============================================
  console.log('📂 Creating categories...');
  const categoriesData = [
    { name: 'Bridal Jewellery', slug: 'bridal', level: 0, sortOrder: 1, icon: '💍', description: 'Exquisite bridal collections for your special day' },
    { name: 'Necklaces & Sets', slug: 'necklaces-sets', level: 1, parentSlug: 'bridal', sortOrder: 1 },
    { name: 'Earrings & Jhumkas', slug: 'earrings-jhumkas', level: 1, parentSlug: 'bridal', sortOrder: 2 },
    { name: 'Maang Tikka & Matha Patti', slug: 'maang-tikka', level: 1, parentSlug: 'bridal', sortOrder: 3 },
    { name: 'Bridal Bangles & Kadas', slug: 'bridal-bangles', level: 1, parentSlug: 'bridal', sortOrder: 4 },
    { name: 'Waist Belts & Kamarbandh', slug: 'waist-belts', level: 1, parentSlug: 'bridal', sortOrder: 5 },
    
    { name: 'Diamond Jewellery', slug: 'diamond', level: 0, sortOrder: 2, icon: '💎', description: 'Certified diamond jewellery with exceptional brilliance' },
    { name: 'Diamond Rings', slug: 'diamond-rings', level: 1, parentSlug: 'diamond', sortOrder: 1 },
    { name: 'Diamond Necklaces', slug: 'diamond-necklaces', level: 1, parentSlug: 'diamond', sortOrder: 2 },
    { name: 'Diamond Earrings', slug: 'diamond-earrings', level: 1, parentSlug: 'diamond', sortOrder: 3 },
    { name: 'Diamond Bracelets', slug: 'diamond-bracelets', level: 1, parentSlug: 'diamond', sortOrder: 4 },
    { name: 'Diamond Pendants', slug: 'diamond-pendants', level: 1, parentSlug: 'diamond', sortOrder: 5 },
    { name: 'Solitaire Collection', slug: 'solitaire', level: 1, parentSlug: 'diamond', sortOrder: 6 },
    
    { name: 'Gold Jewellery', slug: 'gold', level: 0, sortOrder: 3, icon: '🥇', description: 'Traditional and contemporary gold designs' },
    { name: 'Gold Chains', slug: 'gold-chains', level: 1, parentSlug: 'gold', sortOrder: 1 },
    { name: 'Gold Bangles', slug: 'gold-bangles', level: 1, parentSlug: 'gold', sortOrder: 2 },
    { name: 'Gold Rings', slug: 'gold-rings', level: 1, parentSlug: 'gold', sortOrder: 3 },
    { name: 'Gold Earrings', slug: 'gold-earrings', level: 1, parentSlug: 'gold', sortOrder: 4 },
    { name: 'Gold Necklaces', slug: 'gold-necklaces', level: 1, parentSlug: 'gold', sortOrder: 5 },
    { name: 'Gold Coins & Bars', slug: 'gold-coins', level: 1, parentSlug: 'gold', sortOrder: 6 },
    { name: 'Temple Jewellery', slug: 'temple-jewellery', level: 1, parentSlug: 'gold', sortOrder: 7 },
    { name: 'Antique Gold', slug: 'antique-gold', level: 1, parentSlug: 'gold', sortOrder: 8 },
    
    { name: 'Silver Jewellery', slug: 'silver', level: 0, sortOrder: 4, icon: '🥈', description: 'Sterling silver with modern designs' },
    { name: 'Silver Rings', slug: 'silver-rings', level: 1, parentSlug: 'silver', sortOrder: 1 },
    { name: 'Silver Necklaces', slug: 'silver-necklaces', level: 1, parentSlug: 'silver', sortOrder: 2 },
    { name: 'Silver Earrings', slug: 'silver-earrings', level: 1, parentSlug: 'silver', sortOrder: 3 },
    { name: 'Silver Bracelets', slug: 'silver-bracelets', level: 1, parentSlug: 'silver', sortOrder: 4 },
    { name: 'Silver Anklets', slug: 'silver-anklets', level: 1, parentSlug: 'silver', sortOrder: 5 },
    { name: 'Oxidised Silver', slug: 'oxidised-silver', level: 1, parentSlug: 'silver', sortOrder: 6 },
    { name: 'Silver Coins', slug: 'silver-coins', level: 1, parentSlug: 'silver', sortOrder: 7 },
    
    { name: 'Gemstone Jewellery', slug: 'gemstone', level: 0, sortOrder: 5, icon: '🔮', description: 'Precious and semi-precious gemstone creations' },
    { name: 'Ruby Jewellery', slug: 'ruby', level: 1, parentSlug: 'gemstone', sortOrder: 1 },
    { name: 'Emerald Jewellery', slug: 'emerald', level: 1, parentSlug: 'gemstone', sortOrder: 2 },
    { name: 'Sapphire Jewellery', slug: 'sapphire', level: 1, parentSlug: 'gemstone', sortOrder: 3 },
    { name: 'Pearl Jewellery', slug: 'pearl', level: 1, parentSlug: 'gemstone', sortOrder: 4 },
    { name: 'Navratna Jewellery', slug: 'navratna', level: 1, parentSlug: 'gemstone', sortOrder: 5 },
    
    { name: 'Men\'s Jewellery', slug: 'mens', level: 0, sortOrder: 6, icon: '👔', description: 'Sophisticated jewellery for the modern gentleman' },
    { name: 'Men\'s Rings', slug: 'mens-rings', level: 1, parentSlug: 'mens', sortOrder: 1 },
    { name: 'Men\'s Chains', slug: 'mens-chains', level: 1, parentSlug: 'mens', sortOrder: 2 },
    { name: 'Cufflinks', slug: 'cufflinks', level: 1, parentSlug: 'mens', sortOrder: 3 },
    { name: 'Tie Pins', slug: 'tie-pins', level: 1, parentSlug: 'mens', sortOrder: 4 },
    { name: 'Brooches', slug: 'brooches', level: 1, parentSlug: 'mens', sortOrder: 5 },
    { name: 'Kada & Bracelets', slug: 'mens-kada', level: 1, parentSlug: 'mens', sortOrder: 6 },
    
    { name: 'Kids Jewellery', slug: 'kids', level: 0, sortOrder: 7, icon: '👶', description: 'Safe and adorable jewellery for little ones' },
    { name: 'Baby Gold', slug: 'baby-gold', level: 1, parentSlug: 'kids', sortOrder: 1 },
    { name: 'Kids Earrings', slug: 'kids-earrings', level: 1, parentSlug: 'kids', sortOrder: 2 },
    { name: 'Kids Bangles', slug: 'kids-bangles', level: 1, parentSlug: 'kids', sortOrder: 3 },
    { name: 'Kids Pendants', slug: 'kids-pendants', level: 1, parentSlug: 'kids', sortOrder: 4 },
    
    { name: 'Gifting', slug: 'gifting', level: 0, sortOrder: 8, icon: '🎁', description: 'Curated gift collections for every occasion' },
    { name: 'Anniversary Gifts', slug: 'anniversary-gifts', level: 1, parentSlug: 'gifting', sortOrder: 1 },
    { name: 'Birthday Gifts', slug: 'birthday-gifts', level: 1, parentSlug: 'gifting', sortOrder: 2 },
    { name: 'Festival Gifts', slug: 'festival-gifts', level: 1, parentSlug: 'gifting', sortOrder: 3 },
    { name: 'Corporate Gifts', slug: 'corporate-gifts', level: 1, parentSlug: 'gifting', sortOrder: 4 },
    { name: 'Gift Vouchers', slug: 'gift-vouchers', level: 1, parentSlug: 'gifting', sortOrder: 5 },
  ];

  const categoryMap = new Map<string, string>();
  
  for (const catData of categoriesData) {
    const parent = catData.parentSlug ? categoryMap.get(catData.parentSlug) : null;
    const category = await prisma.category.create({
      data: {
        name: catData.name,
        slug: catData.slug,
        description: catData.description,
        level: catData.level,
        parentId: parent,
        sortOrder: catData.sortOrder,
        isActive: true,
      },
    });
    categoryMap.set(catData.slug, category.id);
  }

  // ============================================
  // COLLECTIONS
  // ============================================
  console.log('🎨 Creating collections...');
  const collections = await Promise.all([
    prisma.collection.create({
      data: {
        name: 'Royal Heritage',
        slug: 'royal-heritage',
        description: 'Inspired by the grandeur of Indian royalty, this collection features intricate craftsmanship with precious gemstones set in 22K gold.',
        shortDesc: 'Regal designs inspired by Indian royalty',
        image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
        bannerImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600',
        theme: { primaryColor: '#C9A24B', accentColor: '#0F3D2E', font: 'Cormorant' },
        isActive: true,
        isFeatured: true,
        sortOrder: 1,
        seoTitle: 'Royal Heritage Collection | AURELIA JEWELS',
        seoDesc: 'Discover regal jewellery inspired by Indian royalty. Exquisite 22K gold with precious gemstones.',
      },
    }),
    prisma.collection.create({
      data: {
        name: 'Modern Minimalist',
        slug: 'modern-minimalist',
        description: 'Clean lines, geometric forms, and understated elegance. Perfect for everyday luxury in 18K gold and diamonds.',
        shortDesc: 'Contemporary designs for everyday elegance',
        image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
        bannerImage: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=1600',
        theme: { primaryColor: '#B76E79', accentColor: '#FAF7F2', font: 'Inter' },
        isActive: true,
        isFeatured: true,
        sortOrder: 2,
        seoTitle: 'Modern Minimalist Collection | AURELIA JEWELS',
        seoDesc: 'Contemporary 18K gold and diamond jewellery with clean, minimalist designs.',
      },
    }),
    prisma.collection.create({
      data: {
        name: 'Bridal Splendor',
        slug: 'bridal-splendor',
        description: 'The ultimate bridal collection featuring heirloom-quality sets designed to make every bride feel like royalty on her special day.',
        shortDesc: 'Heirloom bridal sets for your special day',
        image: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=800',
        bannerImage: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1600',
        theme: { primaryColor: '#C9A24B', accentColor: '#B76E79', font: 'Playfair' },
        isActive: true,
        isFeatured: true,
        sortOrder: 3,
        startDate: new Date('2024-10-01'),
        endDate: new Date('2025-03-31'),
        seoTitle: 'Bridal Splendor Collection | AURELIA JEWELS',
        seoDesc: 'Exquisite bridal jewellery sets in 22K gold with diamonds and precious gemstones.',
      },
    }),
    prisma.collection.create({
      data: {
        name: 'Celestial Diamonds',
        slug: 'celestial-diamonds',
        description: 'A curated selection of exceptional diamonds - from classic solitaires to fancy cuts - each hand-selected for superior fire and brilliance.',
        shortDesc: 'Exceptional diamonds with superior brilliance',
        image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
        bannerImage: 'https://images.unsplash.com/photo-1599643478518-17488fbbcd72?w=1600',
        theme: { primaryColor: '#FFFFFF', accentColor: '#0B0B0D', font: 'Cormorant' },
        isActive: true,
        isFeatured: true,
        sortOrder: 4,
        seoTitle: 'Celestial Diamonds Collection | AURELIA JEWELS',
        seoDesc: 'Hand-selected certified diamonds with exceptional fire and brilliance. Solitaires, fancy cuts, and more.',
      },
    }),
    prisma.collection.create({
      data: {
        name: 'Temple Traditions',
        slug: 'temple-traditions',
        description: 'Sacred geometry and divine motifs inspired by ancient temple architecture. Handcrafted in pure gold with traditional techniques.',
        shortDesc: 'Divine motifs from temple architecture',
        image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
        bannerImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600',
        theme: { primaryColor: '#C9A24B', accentColor: '#0F3D2E', font: 'Cormorant' },
        isActive: true,
        isFeatured: false,
        sortOrder: 5,
        seoTitle: 'Temple Traditions Collection | AURELIA JEWELS',
        seoDesc: 'Traditional temple jewellery in pure gold with sacred motifs and divine symbols.',
      },
    }),
  ]);

  // ============================================
  // GEMSTONES
  // ============================================
  console.log('💎 Creating gemstones...');
  const gemstones = await Promise.all([
    prisma.gemstone.create({ data: { name: 'Diamond', slug: 'diamond', type: 'DIAMOND', color: 'Colorless', clarity: 'VVS1', cut: 'ROUND', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Diamond', slug: 'diamond-vvs2', type: 'DIAMOND', color: 'Colorless', clarity: 'VVS2', cut: 'ROUND', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Diamond', slug: 'diamond-vs1', type: 'DIAMOND', color: 'Colorless', clarity: 'VS1', cut: 'ROUND', origin: 'Natural', certification: 'IGI', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Diamond', slug: 'diamond-oval', type: 'DIAMOND', color: 'Colorless', clarity: 'VVS1', cut: 'OVAL', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Diamond', slug: 'diamond-pear', type: 'DIAMOND', color: 'Colorless', clarity: 'VS1', cut: 'PEAR', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Diamond', slug: 'diamond-cushion', type: 'DIAMOND', color: 'Colorless', clarity: 'VVS2', cut: 'CUSHION', origin: 'Lab-grown', certification: 'IGI', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Ruby', slug: 'ruby-burmese', type: 'RUBY', color: 'Pigeon Blood Red', clarity: 'VVS', cut: 'OVAL', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Emerald', slug: 'emerald-colombian', type: 'EMERALD', color: 'Vivid Green', clarity: 'VS', cut: 'EMERALD', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Blue Sapphire', slug: 'sapphire-blue', type: 'SAPPHIRE', color: 'Royal Blue', clarity: 'VVS', cut: 'OVAL', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Yellow Sapphire', slug: 'sapphire-yellow', type: 'SAPPHIRE', color: 'Canary Yellow', clarity: 'VVS', cut: 'CUSHION', origin: 'Natural', certification: 'GIA', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Pearl', slug: 'pearl-south-sea', type: 'PEARL', color: 'White with Silver Overtone', clarity: 'AAA', cut: 'ROUND', origin: 'Natural', certification: 'NONE', isActive: true } }),
    prisma.gemstone.create({ data: { name: 'Pearl', slug: 'pearl-tahitian', type: 'PEARL', color: 'Peacock Green', clarity: 'AAA', cut: 'ROUND', origin: 'Natural', certification: 'NONE', isActive: true } }),
  ]);

  const gemstoneMap = new Map(gemstones.map(g => [g.slug, g.id]));

  // ============================================
  // PRODUCTS (40+ realistic products)
  // ============================================
  console.log('💍 Creating products...');
  
  const productData = [
    // BRIDAL COLLECTION
    {
      name: 'Maharani Bridal Necklace Set',
      slug: 'maharani-bridal-necklace-set',
      sku: 'BRD-NEC-001',
      shortDesc: 'Majestic 22K gold necklace set with polki diamonds, rubies, and emeralds',
      description: 'The Maharani Bridal Necklace Set is a masterpiece of traditional craftsmanship. Featuring uncut polki diamonds set in 22K yellow gold, adorned with pigeon blood rubies and Colombian emeralds. This heirloom piece includes a statement necklace, matching jhumka earrings, maang tikka, and a delicate nath. Each piece is handcrafted by master artisans using centuries-old techniques.',
      categorySlug: 'necklaces-sets',
      collectionSlug: 'royal-heritage',
      basePrice: 485000,
      compareAtPrice: 525000,
      weightGrams: 185.5,
      materials: ['gold', 'diamond', 'ruby', 'emerald'],
      tags: ['bridal', 'heirloom', 'polki', 'traditional'],
      isFeatured: true,
      isNew: true,
      requiresSizing: false,
      variants: [
        { name: '22K Yellow Gold / Polki Diamond / Ruby / Emerald', metal: 'YELLOW_GOLD', purity: '22K', stoneType: 'DIAMOND', stoneQuality: 'POLKI', stoneCarat: 28.5, weightGrams: 185.5, price: 485000, stockQty: 2, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond', caratWeight: 28.5, count: 1, settingType: 'POLKI', position: 'CENTER', isPrimary: true },
        { gemstoneSlug: 'ruby-burmese', caratWeight: 12.3, count: 24, settingType: 'BEZEL', position: 'ACCENT' },
        { gemstoneSlug: 'emerald-colombian', caratWeight: 8.7, count: 18, settingType: 'BEZEL', position: 'ACCENT' },
      ],
      images: [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
        'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
      ],
    },
    {
      name: 'Rani Haar with Polki & Emeralds',
      slug: 'rani-haar-polki-emeralds',
      sku: 'BRD-NEC-002',
      shortDesc: 'Traditional long necklace with uncut diamonds and emerald drops',
      description: 'A stunning Rani Haar featuring layers of polki diamonds interspersed with emerald beads and drops. The piece culminates in a magnificent pendant with a central emerald surrounded by a halo of diamonds. Perfect for the bride who wants to make a regal statement.',
      categorySlug: 'necklaces-sets',
      collectionSlug: 'bridal-splendor',
      basePrice: 375000,
      compareAtPrice: 410000,
      weightGrams: 142.0,
      materials: ['gold', 'diamond', 'emerald'],
      tags: ['bridal', 'rani-haar', 'polki', 'emerald'],
      isFeatured: true,
      variants: [
        { name: '22K Yellow Gold / Polki Diamond / Emerald', metal: 'YELLOW_GOLD', purity: '22K', stoneType: 'DIAMOND', stoneQuality: 'POLKI', stoneCarat: 22.0, weightGrams: 142.0, price: 375000, stockQty: 3, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond', caratWeight: 22.0, count: 1, settingType: 'POLKI', position: 'CENTER', isPrimary: true },
        { gemstoneSlug: 'emerald-colombian', caratWeight: 15.2, count: 32, settingType: 'BEZEL', position: 'ACCENT' },
      ],
      images: [
        'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=1200',
      ],
    },
    {
      name: 'Kundan Bridal Choker Set',
      slug: 'kundan-bridal-choker-set',
      sku: 'BRD-NEC-003',
      shortDesc: 'Exquisite kundan choker with matching earrings and maang tikka',
      description: 'This Kundan Bridal Choker Set showcases the finest Rajasthani craftsmanship. The choker features layers of kundan-set gemstones including rubies, emeralds, and pearls, all set in 22K gold. The set includes matching chandelier earrings and a maang tikka with a central polki diamond.',
      categorySlug: 'necklaces-sets',
      collectionSlug: 'temple-traditions',
      basePrice: 285000,
      weightGrams: 98.5,
      materials: ['gold', 'ruby', 'emerald', 'pearl'],
      tags: ['bridal', 'kundan', 'choker', 'traditional'],
      variants: [
        { name: '22K Yellow Gold / Kundan / Ruby / Emerald / Pearl', metal: 'YELLOW_GOLD', purity: '22K', stoneType: 'MIXED', stoneQuality: 'KUNDAN', stoneCarat: 18.5, weightGrams: 98.5, price: 285000, stockQty: 4, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'ruby-burmese', caratWeight: 8.2, count: 20, settingType: 'KUNDAN', position: 'ACCENT' },
        { gemstoneSlug: 'emerald-colombian', caratWeight: 5.4, count: 15, settingType: 'KUNDAN', position: 'ACCENT' },
        { gemstoneSlug: 'pearl-south-sea', caratWeight: 4.9, count: 12, settingType: 'KUNDAN', position: 'ACCENT' },
      ],
      images: [
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
      ],
    },

    // DIAMOND COLLECTION
    {
      name: 'Celestial Solitaire Ring',
      slug: 'celestial-solitaire-ring',
      sku: 'DIA-RNG-001',
      shortDesc: '1.5 carat GIA certified round brilliant diamond in platinum',
      description: 'The Celestial Solitaire Ring features a magnificent 1.50 carat round brilliant cut diamond, GIA certified at F color and VVS1 clarity. Set in a classic four-prong platinum setting that maximizes light return. The knife-edge band tapers elegantly toward the center stone, creating a timeless silhouette.',
      categorySlug: 'diamond-rings',
      collectionSlug: 'celestial-diamonds',
      basePrice: 850000,
      compareAtPrice: 925000,
      weightGrams: 4.2,
      materials: ['platinum', 'diamond'],
      tags: ['solitaire', 'engagement', 'platinum', 'gia-certified'],
      isFeatured: true,
      isNew: true,
      isBestseller: true,
      requiresSizing: true,
      variants: [
        { name: 'Platinum 950 / 1.50ct F/VVS1 / Size 12', metal: 'PLATINUM', purity: '950', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.50, weightGrams: 4.2, price: 850000, stockQty: 1, isDefault: true },
        { name: 'Platinum 950 / 1.50ct F/VVS1 / Size 14', metal: 'PLATINUM', purity: '950', size: '14', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.50, weightGrams: 4.3, price: 850000, stockQty: 1, isDefault: false },
        { name: 'Platinum 950 / 1.50ct F/VVS1 / Size 16', metal: 'PLATINUM', purity: '950', size: '16', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.50, weightGrams: 4.4, price: 850000, stockQty: 1, isDefault: false },
        { name: '18K White Gold / 1.50ct F/VVS1 / Size 12', metal: 'WHITE_GOLD', purity: '18K', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS1', stoneCarat: 1.50, weightGrams: 3.8, price: 795000, stockQty: 1, isDefault: false },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond', caratWeight: 1.50, count: 1, settingType: 'PRONG', position: 'CENTER', isPrimary: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },
    {
      name: 'Halo Diamond Pendant',
      slug: 'halo-diamond-pendant',
      sku: 'DIA-PEN-001',
      shortDesc: '0.75ct center diamond with halo in 18K white gold',
      description: 'A dazzling halo pendant featuring a 0.75 carat round brilliant diamond surrounded by a pavé halo of 0.25 carats of accent diamonds. The 18K white gold setting enhances the diamond\'s brilliance. Comes with an 18-inch 18K white gold chain.',
      categorySlug: 'diamond-pendants',
      collectionSlug: 'modern-minimalist',
      basePrice: 185000,
      compareAtPrice: 210000,
      weightGrams: 3.5,
      materials: ['gold', 'diamond'],
      tags: ['halo', 'pendant', 'white-gold', 'everyday'],
      isFeatured: true,
      variants: [
        { name: '18K White Gold / 0.75ct Center / 0.25ct Halo', metal: 'WHITE_GOLD', purity: '18K', stoneType: 'DIAMOND', stoneQuality: 'VS1', stoneCarat: 1.0, weightGrams: 3.5, price: 185000, stockQty: 5, isDefault: true },
        { name: '18K Yellow Gold / 0.75ct Center / 0.25ct Halo', metal: 'YELLOW_GOLD', purity: '18K', stoneType: 'DIAMOND', stoneQuality: 'VS1', stoneCarat: 1.0, weightGrams: 3.5, price: 185000, stockQty: 3, isDefault: false },
        { name: '18K Rose Gold / 0.75ct Center / 0.25ct Halo', metal: 'ROSE_GOLD', purity: '18K', stoneType: 'DIAMOND', stoneQuality: 'VS1', stoneCarat: 1.0, weightGrams: 3.5, price: 185000, stockQty: 2, isDefault: false },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond-vs1', caratWeight: 0.75, count: 1, settingType: 'PRONG', position: 'CENTER', isPrimary: true },
        { gemstoneSlug: 'diamond-vvs2', caratWeight: 0.25, count: 18, settingType: 'PAVE', position: 'HALO' },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },
    {
      name: 'Diamond Tennis Bracelet',
      slug: 'diamond-tennis-bracelet',
      sku: 'DIA-BRC-001',
      shortDesc: '3 carat total weight, 18K white gold, flexible setting',
      description: 'A classic tennis bracelet featuring 3.00 carats of round brilliant diamonds in a flexible four-prong setting. Each diamond is hand-selected for G-H color and VS clarity. The secure box clasp with figure-eight safety ensures peace of mind. Available in 7-inch standard length.',
      categorySlug: 'diamond-bracelets',
      collectionSlug: 'celestial-diamonds',
      basePrice: 425000,
      compareAtPrice: 475000,
      weightGrams: 12.8,
      materials: ['gold', 'diamond'],
      tags: ['tennis-bracelet', 'white-gold', 'classic', 'everyday-luxury'],
      isBestseller: true,
      variants: [
        { name: '18K White Gold / 3.00cttw / 7 inch', metal: 'WHITE_GOLD', purity: '18K', stoneType: 'DIAMOND', stoneQuality: 'VS', stoneCarat: 3.0, weightGrams: 12.8, price: 425000, stockQty: 3, isDefault: true },
        { name: '18K White Gold / 4.00cttw / 7 inch', metal: 'WHITE_GOLD', purity: '18K', stoneType: 'DIAMOND', stoneQuality: 'VS', stoneCarat: 4.0, weightGrams: 14.2, price: 565000, stockQty: 2, isDefault: false },
        { name: '18K Yellow Gold / 3.00cttw / 7 inch', metal: 'YELLOW_GOLD', purity: '18K', stoneType: 'DIAMOND', stoneQuality: 'VS', stoneCarat: 3.0, weightGrams: 12.8, price: 425000, stockQty: 2, isDefault: false },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond-vs1', caratWeight: 3.0, count: 40, settingType: 'PRONG', position: 'CENTER', isPrimary: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },
    {
      name: 'Three-Stone Diamond Ring',
      slug: 'three-stone-diamond-ring',
      sku: 'DIA-RNG-002',
      shortDesc: 'Past, present, future - 1.5ct total in platinum',
      description: 'Symbolizing your past, present, and future, this three-stone ring features a 0.70 carat center diamond flanked by two 0.40 carat side stones. All diamonds are GIA certified. The platinum setting features a subtle cathedral profile with pavé diamonds on the gallery.',
      categorySlug: 'diamond-rings',
      collectionSlug: 'celestial-diamonds',
      basePrice: 585000,
      weightGrams: 5.1,
      materials: ['platinum', 'diamond'],
      tags: ['three-stone', 'anniversary', 'platinum', 'symbolic'],
      requiresSizing: true,
      variants: [
        { name: 'Platinum 950 / 1.50cttw / Size 12', metal: 'PLATINUM', purity: '950', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS2', stoneCarat: 1.5, weightGrams: 5.1, price: 585000, stockQty: 2, isDefault: true },
        { name: '18K White Gold / 1.50cttw / Size 12', metal: 'WHITE_GOLD', purity: '18K', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VVS2', stoneCarat: 1.5, weightGrams: 4.6, price: 525000, stockQty: 2, isDefault: false },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond-vvs2', caratWeight: 0.70, count: 1, settingType: 'PRONG', position: 'CENTER', isPrimary: true },
        { gemstoneSlug: 'diamond-vvs2', caratWeight: 0.40, count: 2, settingType: 'PRONG', position: 'SIDE' },
      ],
      images: [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
      ],
    },

    // GOLD COLLECTION
    {
      name: 'Heritage Temple Necklace',
      slug: 'heritage-temple-necklace',
      sku: 'GLD-NEC-001',
      shortDesc: '22K gold temple necklace with Lakshmi motifs and pearl drops',
      description: 'This Heritage Temple Necklace is a masterpiece of South Indian craftsmanship. Featuring Goddess Lakshmi motifs hand-engraved in 22K gold, adorned with natural pearl drops and rubies. The necklace includes a detachable pendant that can be worn separately. A true heirloom piece.',
      categorySlug: 'temple-jewellery',
      collectionSlug: 'temple-traditions',
      basePrice: 195000,
      compareAtPrice: 220000,
      weightGrams: 56.8,
      materials: ['gold', 'ruby', 'pearl'],
      tags: ['temple', 'heritage', 'lakshmi', 'heirloom', '22k-gold'],
      isFeatured: true,
      variants: [
        { name: '22K Yellow Gold / Ruby / Pearl', metal: 'YELLOW_GOLD', purity: '22K', stoneType: 'MIXED', stoneQuality: 'NATURAL', stoneCarat: 4.2, weightGrams: 56.8, price: 195000, stockQty: 3, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'ruby-burmese', caratWeight: 2.1, count: 8, settingType: 'BEZEL', position: 'ACCENT' },
        { gemstoneSlug: 'pearl-south-sea', caratWeight: 2.1, count: 12, settingType: 'BEZEL', position: 'DROP' },
      ],
      images: [
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
      ],
    },
    {
      name: 'Antique Gold Jhumka Earrings',
      slug: 'antique-gold-jhumka-earrings',
      sku: 'GLD-EAR-001',
      shortDesc: 'Handcrafted 22K antique finish jhumkas with ruby and pearl',
      description: 'These exquisite Antique Gold Jhumkas feature the traditional bell-shaped design with intricate filigree work. The oxidized finish highlights the detailed craftsmanship. Each jhumka is adorned with a ruby at the top and cascading pearl drops. Lightweight and comfortable for all-day wear.',
      categorySlug: 'earrings-jhumkas',
      collectionSlug: 'royal-heritage',
      basePrice: 48500,
      compareAtPrice: 55000,
      weightGrams: 18.5,
      materials: ['gold', 'ruby', 'pearl'],
      tags: ['antique', 'jhumka', 'filigree', 'oxidised', 'traditional'],
      isBestseller: true,
      variants: [
        { name: '22K Yellow Gold (Antique Finish) / Ruby / Pearl', metal: 'YELLOW_GOLD', purity: '22K', stoneType: 'MIXED', stoneQuality: 'NATURAL', stoneCarat: 1.8, weightGrams: 18.5, price: 48500, stockQty: 8, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'ruby-burmese', caratWeight: 0.9, count: 2, settingType: 'BEZEL', position: 'CENTER' },
        { gemstoneSlug: 'pearl-south-sea', caratWeight: 0.9, count: 10, settingType: 'BEZEL', position: 'DROP' },
      ],
      images: [
        'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
      ],
    },
    {
      name: 'Daily Wear Gold Chain',
      slug: 'daily-wear-gold-chain',
      sku: 'GLD-CHN-001',
      shortDesc: '18K yellow gold cable chain - 20 inches, 5.5g',
      description: 'A versatile 18K yellow gold cable chain perfect for everyday wear. The classic cable link design offers durability and timeless style. Features a secure lobster clasp. Ideal for wearing alone or with a pendant.',
      categorySlug: 'gold-chains',
      collectionSlug: 'modern-minimalist',
      basePrice: 38500,
      compareAtPrice: 42000,
      weightGrams: 5.5,
      materials: ['gold'],
      tags: ['daily-wear', 'chain', '18k', 'versatile', 'cable-link'],
      variants: [
        { name: '18K Yellow Gold / 20 inch / 5.5g', metal: 'YELLOW_GOLD', purity: '18K', size: '20 inch', weightGrams: 5.5, price: 38500, stockQty: 15, isDefault: true },
        { name: '18K Yellow Gold / 22 inch / 6.2g', metal: 'YELLOW_GOLD', purity: '18K', size: '22 inch', weightGrams: 6.2, price: 43500, stockQty: 10, isDefault: false },
        { name: '18K White Gold / 20 inch / 5.5g', metal: 'WHITE_GOLD', purity: '18K', size: '20 inch', weightGrams: 5.5, price: 41500, stockQty: 5, isDefault: false },
        { name: '18K Rose Gold / 20 inch / 5.5g', metal: 'ROSE_GOLD', purity: '18K', size: '20 inch', weightGrams: 5.5, price: 41500, stockQty: 5, isDefault: false },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },
    {
      name: 'Gold Coin - 8 Gram (24K)',
      slug: 'gold-coin-8g-24k',
      sku: 'GLD-COIN-001',
      shortDesc: 'BIS hallmarked 24K gold coin - 8 grams, 999 purity',
      description: 'Pure 24K (999 fineness) gold coin, BIS hallmarked for guaranteed purity. Each coin comes in a tamper-proof certicard with unique serial number. Perfect for investment, gifting, or religious occasions. Available in 1g, 2g, 4g, 8g, and 10g denominations.',
      categorySlug: 'gold-coins',
      collectionSlug: 'gifting',
      basePrice: 52000,
      weightGrams: 8.0,
      materials: ['gold'],
      tags: ['investment', '24k', 'bis-hallmarked', 'gift', 'certicard'],
      variants: [
        { name: '24K Gold / 999 Purity / 8 Gram', metal: 'YELLOW_GOLD', purity: '24K', stoneType: 'NONE', weightGrams: 8.0, price: 52000, stockQty: 50, isDefault: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1610375461246-83df859d4ae9?w=1200',
      ],
    },
    {
      name: 'Gold Bangle Set (Pair)',
      slug: 'gold-bangle-set-pair',
      sku: 'GLD-BNG-001',
      shortDesc: '22K gold plain bangles - 30g pair, smooth finish',
      description: 'A classic pair of 22K yellow gold plain bangles with a high-polish finish. The smooth, rounded profile ensures comfortable daily wear. Traditional design that complements both ethnic and contemporary outfits. Sold as a pair (2 bangles).',
      categorySlug: 'gold-bangles',
      collectionSlug: 'royal-heritage',
      basePrice: 185000,
      compareAtPrice: 200000,
      weightGrams: 30.0,
      materials: ['gold'],
      tags: ['bangle', 'pair', '22k', 'daily-wear', 'classic'],
      variants: [
        { name: '22K Yellow Gold / 2.4 inch / 30g pair', metal: 'YELLOW_GOLD', purity: '22K', size: '2.4 inch', weightGrams: 30.0, price: 185000, stockQty: 12, isDefault: true },
        { name: '22K Yellow Gold / 2.6 inch / 35g pair', metal: 'YELLOW_GOLD', purity: '22K', size: '2.6 inch', weightGrams: 35.0, price: 215000, stockQty: 8, isDefault: false },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },

    // SILVER COLLECTION
    {
      name: 'Oxidised Silver Statement Necklace',
      slug: 'oxidised-silver-statement-necklace',
      sku: 'SLV-NEC-001',
      shortDesc: 'Handcrafted oxidised silver with geometric motifs',
      description: 'A bold statement necklace in oxidised sterling silver featuring geometric tribal-inspired motifs. The darkened finish creates depth and contrast. Lightweight despite its substantial appearance. Perfect for both ethnic and western wear.',
      categorySlug: 'oxidised-silver',
      collectionSlug: 'modern-minimalist',
      basePrice: 12500,
      compareAtPrice: 15000,
      weightGrams: 45.0,
      materials: ['silver'],
      tags: ['oxidised', 'statement', 'geometric', 'tribal', 'versatile'],
      isNew: true,
      variants: [
        { name: '925 Sterling Silver (Oxidised) / One Size', metal: 'SILVER', purity: '925', stoneType: 'NONE', weightGrams: 45.0, price: 12500, stockQty: 20, isDefault: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },
    {
      name: 'Silver Anklet with Ghungroo',
      slug: 'silver-anklet-ghungroo',
      sku: 'SLV-ANK-001',
      shortDesc: '925 silver payal with melodious ghungroo bells',
      description: 'Traditional silver anklet (payal) featuring delicate chains and melodious ghungroo (small bells). Handcrafted in 925 sterling silver with a secure hook closure. The gentle chime adds grace to every step. Available in adjustable size.',
      categorySlug: 'silver-anklets',
      collectionSlug: 'royal-heritage',
      basePrice: 3850,
      compareAtPrice: 4500,
      weightGrams: 15.0,
      materials: ['silver'],
      tags: ['anklet', 'payal', 'ghungroo', 'traditional', 'melodious'],
      variants: [
        { name: '925 Sterling Silver / Adjustable / 15g', metal: 'SILVER', purity: '925', size: 'Adjustable', weightGrams: 15.0, price: 3850, stockQty: 30, isDefault: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
      ],
    },

    // GEMSTONE COLLECTION
    {
      name: 'Burmese Ruby Ring',
      slug: 'burmese-ruby-ring',
      sku: 'GEM-RNG-001',
      shortDesc: '2.5 carat pigeon blood ruby with diamond halo in 18K gold',
      description: 'An exceptional Burmese ruby ring featuring a 2.50 carat pigeon blood red ruby, GIA certified, surrounded by a halo of VS diamonds. The 18K yellow gold setting complements the ruby\'s vivid color. The ring shank features pavé diamonds for added brilliance.',
      categorySlug: 'ruby',
      collectionSlug: 'royal-heritage',
      basePrice: 675000,
      compareAtPrice: 750000,
      weightGrams: 6.8,
      materials: ['gold', 'ruby', 'diamond'],
      tags: ['ruby', 'burmese', 'pigeon-blood', 'halo', 'gia-certified'],
      isFeatured: true,
      requiresSizing: true,
      variants: [
        { name: '18K Yellow Gold / 2.50ct Ruby / 0.45ct Diamond Halo / Size 12', metal: 'YELLOW_GOLD', purity: '18K', size: '12', stoneType: 'RUBY', stoneQuality: 'PIGEON_BLOOD', stoneCarat: 2.5, weightGrams: 6.8, price: 675000, stockQty: 1, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'ruby-burmese', caratWeight: 2.50, count: 1, settingType: 'PRONG', position: 'CENTER', isPrimary: true },
        { gemstoneSlug: 'diamond-vvs2', caratWeight: 0.45, count: 16, settingType: 'PAVE', position: 'HALO' },
      ],
      images: [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
      ],
    },
    {
      name: 'Colombian Emerald Pendant',
      slug: 'colombian-emerald-pendant',
      sku: 'GEM-PEN-001',
      shortDesc: '3.2 carat emerald cut Colombian emerald in 18K white gold',
      description: 'A breathtaking Colombian emerald pendant showcasing a 3.20 carat emerald-cut emerald with exceptional clarity and vivid green color. Set in 18K white gold with a diamond bail. The clean lines of the emerald cut highlight the stone\'s natural beauty.',
      categorySlug: 'emerald',
      collectionSlug: 'royal-heritage',
      basePrice: 425000,
      weightGrams: 4.2,
      materials: ['gold', 'emerald', 'diamond'],
      tags: ['emerald', 'colombian', 'emerald-cut', 'white-gold', 'vivid-green'],
      variants: [
        { name: '18K White Gold / 3.20ct Emerald / Diamond Bail', metal: 'WHITE_GOLD', purity: '18K', stoneType: 'EMERALD', stoneQuality: 'VIVID_GREEN', stoneCarat: 3.2, weightGrams: 4.2, price: 425000, stockQty: 1, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'emerald-colombian', caratWeight: 3.20, count: 1, settingType: 'BEZEL', position: 'CENTER', isPrimary: true },
        { gemstoneSlug: 'diamond-vvs2', caratWeight: 0.15, count: 8, settingType: 'PAVE', position: 'BAIL' },
      ],
      images: [
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
      ],
    },
    {
      name: 'Navratna Pendant',
      slug: 'navratna-pendant',
      sku: 'GEM-PEN-002',
      shortDesc: 'Nine gemstones representing the celestial bodies in 22K gold',
      description: 'A traditional Navratna pendant featuring all nine planetary gemstones: ruby, pearl, red coral, emerald, yellow sapphire, diamond, blue sapphire, hessonite, and cat\'s eye. Set in 22K yellow gold in the prescribed astrological arrangement. Believed to bring harmony and balance.',
      categorySlug: 'navratna',
      collectionSlug: 'temple-traditions',
      basePrice: 85000,
      compareAtPrice: 95000,
      weightGrams: 8.5,
      materials: ['gold', 'ruby', 'pearl', 'coral', 'emerald', 'sapphire', 'diamond'],
      tags: ['navratna', 'astrological', 'nine-gems', 'traditional', '22k'],
      variants: [
        { name: '22K Yellow Gold / 9 Gemstones', metal: 'YELLOW_GOLD', purity: '22K', stoneType: 'MIXED', stoneQuality: 'NATURAL', stoneCarat: 4.5, weightGrams: 8.5, price: 85000, stockQty: 5, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'ruby-burmese', caratWeight: 0.5, count: 1, settingType: 'BEZEL', position: 'CENTER' },
        { gemstoneSlug: 'pearl-south-sea', caratWeight: 0.5, count: 1, settingType: 'BEZEL', position: 'ACCENT' },
        { gemstoneSlug: 'emerald-colombian', caratWeight: 0.5, count: 1, settingType: 'BEZEL', position: 'ACCENT' },
        { gemstoneSlug: 'sapphire-yellow', caratWeight: 0.5, count: 1, settingType: 'BEZEL', position: 'ACCENT' },
        { gemstoneSlug: 'diamond', caratWeight: 0.3, count: 1, settingType: 'BEZEL', position: 'ACCENT' },
        { gemstoneSlug: 'sapphire-blue', caratWeight: 0.5, count: 1, settingType: 'BEZEL', position: 'ACCENT' },
      ],
      images: [
        'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
      ],
    },

    // MEN'S COLLECTION
    {
      name: 'Signet Ring - Onyx & Gold',
      slug: 'signet-ring-onyx-gold',
      sku: 'MEN-RNG-001',
      shortDesc: '18K yellow gold signet ring with black onyx',
      description: 'A distinguished signet ring crafted in 18K yellow gold featuring a rectangular black onyx panel suitable for engraving. The substantial shank ensures durability. A timeless piece that can be personalized with initials or a family crest.',
      categorySlug: 'mens-rings',
      collectionSlug: 'modern-minimalist',
      basePrice: 42500,
      compareAtPrice: 48000,
      weightGrams: 12.5,
      materials: ['gold', 'onyx'],
      tags: ['signet', 'men', 'onyx', 'engravable', 'classic'],
      requiresSizing: true,
      variants: [
        { name: '18K Yellow Gold / Black Onyx / Size 18', metal: 'YELLOW_GOLD', purity: '18K', size: '18', stoneType: 'ONYX', stoneQuality: 'AAA', stoneCarat: 4.0, weightGrams: 12.5, price: 42500, stockQty: 5, isDefault: true },
        { name: '18K Yellow Gold / Black Onyx / Size 20', metal: 'YELLOW_GOLD', purity: '18K', size: '20', stoneType: 'ONYX', stoneQuality: 'AAA', stoneCarat: 4.0, weightGrams: 13.0, price: 42500, stockQty: 5, isDefault: false },
        { name: '18K White Gold / Black Onyx / Size 18', metal: 'WHITE_GOLD', purity: '18K', size: '18', stoneType: 'ONYX', stoneQuality: 'AAA', stoneCarat: 4.0, weightGrams: 12.5, price: 45500, stockQty: 3, isDefault: false },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },
    {
      name: 'Gold Kada (Bracelet) - Men\'s',
      slug: 'gold-kada-mens',
      sku: 'MEN-BRC-001',
      shortDesc: '22K yellow gold solid kada - 35g, textured finish',
      description: 'A traditional Sikh-style gold kada (bracelet) crafted in solid 22K yellow gold. The textured finish adds character while maintaining a masculine aesthetic. Substantial weight and comfortable fit. Symbol of strength and commitment.',
      categorySlug: 'mens-kada',
      collectionSlug: 'royal-heritage',
      basePrice: 215000,
      compareAtPrice: 235000,
      weightGrams: 35.0,
      materials: ['gold'],
      tags: ['kada', 'men', 'sikh', 'solid-gold', 'textured', '22k'],
      variants: [
        { name: '22K Yellow Gold / 2.5 inch / 35g', metal: 'YELLOW_GOLD', purity: '22K', size: '2.5 inch', weightGrams: 35.0, price: 215000, stockQty: 6, isDefault: true },
        { name: '22K Yellow Gold / 2.7 inch / 42g', metal: 'YELLOW_GOLD', purity: '22K', size: '2.7 inch', weightGrams: 42.0, price: 258000, stockQty: 4, isDefault: false },
      ],
      images: [
        'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
      ],
    },
    {
      name: 'Diamond Cufflinks',
      slug: 'diamond-cufflinks',
      sku: 'MEN-CUF-001',
      shortDesc: '18K white gold cufflinks with 0.50cttw diamonds',
      description: 'Elegant cufflinks featuring round brilliant diamonds in a bezel setting. The 18K white gold construction ensures durability and a sophisticated appearance. Swivel back closure for easy wear. Perfect for formal occasions and business attire.',
      categorySlug: 'cufflinks',
      collectionSlug: 'modern-minimalist',
      basePrice: 95000,
      compareAtPrice: 110000,
      weightGrams: 8.0,
      materials: ['gold', 'diamond'],
      tags: ['cufflinks', 'men', 'diamond', 'white-gold', 'formal'],
      variants: [
        { name: '18K White Gold / 0.50cttw Diamonds', metal: 'WHITE_GOLD', purity: '18K', stoneType: 'DIAMOND', stoneQuality: 'VS', stoneCarat: 0.5, weightGrams: 8.0, price: 95000, stockQty: 8, isDefault: true },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond-vs1', caratWeight: 0.50, count: 2, settingType: 'BEZEL', position: 'CENTER', isPrimary: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },

    // KIDS COLLECTION
    {
      name: 'Baby Gold Bracelet',
      slug: 'baby-gold-bracelet',
      sku: 'KID-BRC-001',
      shortDesc: '22K yellow gold baby bracelet with safety clasp - 3g',
      description: 'A delicate 22K yellow gold bracelet designed especially for babies and toddlers. Features a secure safety clasp that requires two hands to open. Smooth, rounded edges prevent scratching. Adjustable length grows with your child. Comes in a keepsake box.',
      categorySlug: 'baby-gold',
      collectionSlug: 'gifting',
      basePrice: 18500,
      compareAtPrice: 21000,
      weightGrams: 3.0,
      materials: ['gold'],
      tags: ['baby', 'kids', 'safety-clasp', 'adjustable', 'keepsake', '22k'],
      variants: [
        { name: '22K Yellow Gold / 5.5 inch / 3g', metal: 'YELLOW_GOLD', purity: '22K', size: '5.5 inch', weightGrams: 3.0, price: 18500, stockQty: 25, isDefault: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
      ],
    },
    {
      name: 'Kids Diamond Stud Earrings',
      slug: 'kids-diamond-stud-earrings',
      sku: 'KID-EAR-001',
      shortDesc: '0.10cttw diamond studs in 14K white gold with screw backs',
      description: 'Perfect first diamond earrings for children. Featuring 0.10 carat total weight of round brilliant diamonds in secure 14K white gold settings with screw backs for safety. Hypoallergenic and comfortable for sensitive ears. Includes a cute jewelry box.',
      categorySlug: 'kids-earrings',
      collectionSlug: 'gifting',
      basePrice: 22500,
      compareAtPrice: 25000,
      weightGrams: 1.2,
      materials: ['gold', 'diamond'],
      tags: ['kids', 'diamond', 'studs', 'screw-back', 'hypoallergenic', 'first-jewelry'],
      variants: [
        { name: '14K White Gold / 0.10cttw / Screw Back', metal: 'WHITE_GOLD', purity: '14K', stoneType: 'DIAMOND', stoneQuality: 'SI', stoneCarat: 0.1, weightGrams: 1.2, price: 22500, stockQty: 15, isDefault: true },
        { name: '14K Yellow Gold / 0.10cttw / Screw Back', metal: 'YELLOW_GOLD', purity: '14K', stoneType: 'DIAMOND', stoneQuality: 'SI', stoneCarat: 0.1, weightGrams: 1.2, price: 22500, stockQty: 10, isDefault: false },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond', caratWeight: 0.10, count: 2, settingType: 'PRONG', position: 'CENTER', isPrimary: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
      ],
    },

    // GIFTING
    {
      name: 'Anniversary Diamond Band',
      slug: 'anniversary-diamond-band',
      sku: 'GFT-BND-001',
      shortDesc: '18K rose gold eternity band with 1.00cttw diamonds',
      description: 'Celebrate your love with this stunning eternity band. Featuring 1.00 carat total weight of round brilliant diamonds set in a shared-prong setting around the entire band. The 18K rose gold adds warmth and romance. Perfect for anniversaries or as a wedding band.',
      categorySlug: 'anniversary-gifts',
      collectionSlug: 'modern-minimalist',
      basePrice: 145000,
      compareAtPrice: 165000,
      weightGrams: 3.8,
      materials: ['gold', 'diamond'],
      tags: ['anniversary', 'eternity', 'rose-gold', 'wedding-band', 'romantic'],
      requiresSizing: true,
      variants: [
        { name: '18K Rose Gold / 1.00cttw / Size 12', metal: 'ROSE_GOLD', purity: '18K', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VS', stoneCarat: 1.0, weightGrams: 3.8, price: 145000, stockQty: 8, isDefault: true },
        { name: '18K Rose Gold / 1.00cttw / Size 14', metal: 'ROSE_GOLD', purity: '18K', size: '14', stoneType: 'DIAMOND', stoneQuality: 'VS', stoneCarat: 1.0, weightGrams: 3.9, price: 145000, stockQty: 6, isDefault: false },
        { name: '18K White Gold / 1.00cttw / Size 12', metal: 'WHITE_GOLD', purity: '18K', size: '12', stoneType: 'DIAMOND', stoneQuality: 'VS', stoneCarat: 1.0, weightGrams: 3.8, price: 145000, stockQty: 5, isDefault: false },
      ],
      gemstones: [
        { gemstoneSlug: 'diamond-vs1', caratWeight: 1.0, count: 18, settingType: 'SHARED_PRONG', position: 'CENTER', isPrimary: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200',
      ],
    },
    {
      name: 'Gift Voucher - ₹50,000',
      slug: 'gift-voucher-50000',
      sku: 'GFT-VOU-001',
      shortDesc: 'Digital gift voucher worth ₹50,000 - valid 12 months',
      description: 'The perfect gift for any occasion. Our digital gift voucher can be redeemed online or at any AURELIA JEWELS showroom. Valid for 12 months from purchase. Delivered instantly via email with a personalized message. No hidden fees.',
      categorySlug: 'gift-vouchers',
      collectionSlug: 'gifting',
      basePrice: 50000,
      weightGrams: 0,
      materials: ['voucher'],
      tags: ['gift-voucher', 'digital', 'instant-delivery', 'any-occasion'],
      variants: [
        { name: '₹50,000 Value / 12 Month Validity', metal: 'NONE', purity: 'NONE', stoneType: 'NONE', weightGrams: 0, price: 50000, stockQty: 999, isDefault: true },
      ],
      images: [
        'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
      ],
    },
  ];

  const productMap = new Map<string, string>();

  for (const pData of productData) {
    const categoryId = categoryMap.get(pData.categorySlug);
    const collectionId = pData.collectionSlug ? categoryMap.get(pData.collectionSlug) : null; // collections have their own IDs
    
    // Find collection by slug
    const collection = await prisma.collection.findUnique({ where: { slug: pData.collectionSlug! } });
    
    const product = await prisma.product.create({
      data: {
        name: pData.name,
        slug: pData.slug,
        sku: pData.sku,
        shortDesc: pData.shortDesc,
        description: pData.description,
        categoryId: categoryId!,
        collectionId: collection?.id,
        basePrice: pData.basePrice,
        compareAtPrice: pData.compareAtPrice,
        costPrice: pData.basePrice * 0.55, // 55% markup
        currency: 'INR',
        isActive: true,
        isFeatured: pData.isFeatured || false,
        isNew: pData.isNew || false,
        isBestseller: pData.isBestseller || false,
        requiresSizing: pData.requiresSizing || false,
        weightGrams: pData.weightGrams,
        materials: pData.materials,
        tags: pData.tags,
        publishedAt: new Date(),
        seoTitle: `${pData.name} | AURELIA JEWELS`,
        seoDesc: pData.shortDesc,
        variants: {
          create: pData.variants.map(v => ({
            ...v,
            costPrice: v.price * 0.55,
            skuCode: `${pData.sku}-${v.metal}-${v.purity}`.replace(/[^A-Z0-9]/g, ''),
            barcode: `890${faker.string.numeric(10)}`,
          })),
        },
        images: {
          create: pData.images.map((url, idx) => ({
            url,
            alt: `${pData.name} - Image ${idx + 1}`,
            type: idx === 0 ? 'MAIN' : 'GALLERY',
            sortOrder: idx,
            width: 1200,
            height: 1200,
          })),
        },
        gemstones: {
          create: pData.gemstones?.map(g => ({
            gemstoneId: gemstoneMap.get(g.gemstoneSlug)!,
            caratWeight: g.caratWeight,
            count: g.count,
            settingType: g.settingType,
            position: g.position,
            isPrimary: g.isPrimary || false,
          })) || [],
        },
      },
    });
    productMap.set(pData.slug, product.id);
  }

  // ============================================
  // GOLD & SILVER RATES (Last 30 days)
  // ============================================
  console.log('📊 Creating gold/silver rates...');
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Simulate realistic gold rate fluctuations
    const baseGold24k = 6350 + Math.sin(i * 0.3) * 150 + faker.number.float({ min: -50, max: 50 });
    const baseGold22k = baseGold24k * 0.916;
    const baseGold18k = baseGold24k * 0.75;
    const baseSilver = 78 + Math.sin(i * 0.2) * 5 + faker.number.float({ min: -2, max: 2 });
    
    await prisma.goldRate.create({
      data: {
        date,
        metal: 'GOLD_24K',
        purity: '999',
        buyPrice: Math.round(baseGold24k * 100) / 100,
        sellPrice: Math.round(baseGold24k * 1.02 * 100) / 100,
        source: GoldRateSource.API_IBJA,
        change24h: i < 29 ? Math.round((baseGold24k - (6350 + Math.sin((i+1) * 0.3) * 150)) * 100) / 100 : 0,
        changePercent: i < 29 ? Math.round(((baseGold24k - (6350 + Math.sin((i+1) * 0.3) * 150)) / (6350 + Math.sin((i+1) * 0.3) * 150) * 100) * 100) / 100 : 0,
      },
    });
    
    await prisma.goldRate.create({
      data: {
        date,
        metal: 'GOLD_22K',
        purity: '916',
        buyPrice: Math.round(baseGold22k * 100) / 100,
        sellPrice: Math.round(baseGold22k * 1.02 * 100) / 100,
        source: GoldRateSource.API_IBJA,
      },
    });
    
    await prisma.goldRate.create({
      data: {
        date,
        metal: 'GOLD_18K',
        purity: '750',
        buyPrice: Math.round(baseGold18k * 100) / 100,
        sellPrice: Math.round(baseGold18k * 1.02 * 100) / 100,
        source: GoldRateSource.API_IBJA,
      },
    });
    
    await prisma.silverRate.create({
      data: {
        date,
        purity: '999',
        buyPrice: Math.round(baseSilver * 100) / 100,
        sellPrice: Math.round(baseSilver * 1.03 * 100) / 100,
        source: GoldRateSource.API_IBJA,
      },
    });
  }

  // ============================================
  // COUPONS
  // ============================================
  console.log('🎫 Creating coupons...');
  await prisma.coupon.createMany({
    data: [
      { code: 'WELCOME10', name: 'Welcome Discount', description: '10% off on first order', type: 'PERCENTAGE', value: 10, minOrderAmount: 10000, maxDiscountAmount: 5000, userUsageLimit: 1, isActive: true, isStackable: false },
      { code: 'GOLD5000', name: 'Gold Purchase Offer', description: '₹5,000 off on gold jewellery above ₹1L', type: 'FIXED_AMOUNT', value: 5000, minOrderAmount: 100000, userUsageLimit: 1, isActive: true },
      { code: 'BRIDAL20', name: 'Bridal Collection Offer', description: '20% off on bridal collection', type: 'PERCENTAGE', value: 20, minOrderAmount: 200000, maxDiscountAmount: 50000, userUsageLimit: 1, isActive: true, applicableCategories: [categoryMap.get('bridal')!] },
      { code: 'FREESHIP', name: 'Free Shipping', description: 'Free shipping on all orders', type: 'FREE_SHIPPING', value: 0, userUsageLimit: 1, isActive: true },
      { code: 'FESTIVE15', name: 'Festive Offer', description: '15% off sitewide', type: 'PERCENTAGE', value: 15, minOrderAmount: 50000, maxDiscountAmount: 10000, userUsageLimit: 1, isActive: true, startsAt: new Date('2024-10-01'), endsAt: new Date('2024-12-31') },
    ],
  });

  // ============================================
  // SHOWROOM ZONES & FLOOR PLAN
  // ============================================
  console.log('🏛️ Creating showroom zones...');
  const zones = await Promise.all([
    prisma.showroomZone.create({
      data: {
        name: 'Entrance & Reception',
        slug: 'entrance-reception',
        description: 'Grand entrance with double-height glass facade and brass-framed doors',
        floor: 0,
        categoryIds: [],
        position: { x: 0, y: 0, z: 0 },
        planPosition: { x: 10, y: 10 },
        planPolygon: { type: 'rect', x: 5, y: 5, width: 20, height: 15 },
        color: '#C9A24B',
        icon: '🚪',
        sortOrder: 1,
        metadata: { lighting: 'warm', music: true, cameraPosition: { x: 0, y: 2.5, z: 15 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Bridal Zone',
        slug: 'bridal-zone',
        description: 'Exclusive bridal jewellery with private viewing rooms',
        floor: 0,
        categoryIds: [categoryMap.get('bridal')!],
        position: { x: -15, y: 0, z: -20 },
        planPosition: { x: 10, y: 40 },
        planPolygon: { type: 'rect', x: 5, y: 35, width: 30, height: 25 },
        color: '#B76E79',
        icon: '💍',
        sortOrder: 2,
        metadata: { lighting: 'spotlight', cameraPosition: { x: -15, y: 2, z: -15 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Diamond Zone',
        slug: 'diamond-zone',
        description: 'Certified diamonds and solitaire collections',
        floor: 0,
        categoryIds: [categoryMap.get('diamond')!],
        position: { x: 15, y: 0, z: -20 },
        planPosition: { x: 55, y: 40 },
        planPolygon: { type: 'rect', x: 50, y: 35, width: 30, height: 25 },
        color: '#FFFFFF',
        icon: '💎',
        sortOrder: 3,
        metadata: { lighting: 'cool-white', security: 'high', cameraPosition: { x: 15, y: 2, z: -15 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Gold Zone',
        slug: 'gold-zone',
        description: 'Traditional and contemporary gold jewellery',
        floor: 0,
        categoryIds: [categoryMap.get('gold')!],
        position: { x: -15, y: 0, z: 20 },
        planPosition: { x: 10, y: 75 },
        planPolygon: { type: 'rect', x: 5, y: 70, width: 30, height: 25 },
        color: '#C9A24B',
        icon: '🥇',
        sortOrder: 4,
        metadata: { lighting: 'warm-gold', cameraPosition: { x: -15, y: 2, z: 25 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Silver & Gifting Zone',
        slug: 'silver-gifting-zone',
        description: 'Sterling silver, gifting collections, and kids jewellery',
        floor: 0,
        categoryIds: [categoryMap.get('silver')!, categoryMap.get('gifting')!, categoryMap.get('kids')!],
        position: { x: 15, y: 0, z: 20 },
        planPosition: { x: 55, y: 75 },
        planPolygon: { type: 'rect', x: 50, y: 70, width: 30, height: 25 },
        color: '#C0C0C0',
        icon: '🎁',
        sortOrder: 5,
        metadata: { lighting: 'neutral', cameraPosition: { x: 15, y: 2, z: 25 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'VIP Consultation Lounge',
        slug: 'vip-lounge',
        description: 'Private consultation area with premium seating',
        floor: 0,
        categoryIds: [],
        position: { x: 0, y: 0, z: -35 },
        planPosition: { x: 50, y: 5 },
        planPolygon: { type: 'rect', x: 40, y: 5, width: 35, height: 20 },
        color: '#0F3D2E',
        icon: '🛋️',
        sortOrder: 6,
        metadata: { lighting: 'ambient', privacy: true, cameraPosition: { x: 0, y: 2, z: -30 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Custom Design Studio',
        slug: 'custom-design-studio',
        description: 'Bespoke jewellery design with 3D visualization',
        floor: 1,
        categoryIds: [],
        position: { x: -20, y: 4, z: -15 },
        planPosition: { x: 15, y: 20 },
        planPolygon: { type: 'rect', x: 10, y: 15, width: 35, height: 30 },
        color: '#8B4513',
        icon: '✏️',
        sortOrder: 7,
        metadata: { lighting: 'daylight', tech: ['3d-scanner', 'cad', 'vr'], cameraPosition: { x: -18, y: 5.5, z: -10 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Gold Testing & Repair Counter',
        slug: 'gold-testing-repair',
        description: 'Certified gold testing and jewellery repair services',
        floor: 1,
        categoryIds: [],
        position: { x: 20, y: 4, z: -15 },
        planPosition: { x: 60, y: 20 },
        planPolygon: { type: 'rect', x: 55, y: 15, width: 30, height: 30 },
        color: '#6B4423',
        icon: '🔧',
        sortOrder: 8,
        metadata: { lighting: 'task', equipment: ['xrf', 'ultrasonic', 'laser-welder'], cameraPosition: { x: 22, y: 5.5, z: -10 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Cashier & Billing',
        slug: 'cashier-billing',
        description: 'Secure billing counter with payment processing',
        floor: 0,
        categoryIds: [],
        position: { x: 0, y: 0, z: 35 },
        planPosition: { x: 35, y: 90 },
        planPolygon: { type: 'rect', x: 30, y: 85, width: 25, height: 10 },
        color: '#0B0B0D',
        icon: '💳',
        sortOrder: 9,
        metadata: { security: 'high', cameraPosition: { x: 0, y: 2, z: 40 } },
      },
    }),
    prisma.showroomZone.create({
      data: {
        name: 'Staff Area',
        slug: 'staff-area',
        description: 'Staff-only area with inventory and break room',
        floor: 1,
        categoryIds: [],
        position: { x: 0, y: 4, z: 25 },
        planPosition: { x: 35, y: 60 },
        planPolygon: { type: 'rect', x: 30, y: 55, width: 30, height: 25 },
        color: '#333333',
        icon: '👥',
        sortOrder: 10,
        metadata: { access: 'staff-only', cameraPosition: { x: 0, y: 5.5, z: 30 } },
      },
    }),
  ]);

  // Create hotspots for each zone
  console.log('📍 Creating showroom hotspots...');
  const bridalZone = zones.find(z => z.slug === 'bridal-zone')!;
  const diamondZone = zones.find(z => z.slug === 'diamond-zone')!;
  const goldZone = zones.find(z => z.slug === 'gold-zone')!;
  
  await prisma.showroomHotspot.createMany({
    data: [
      { zoneId: bridalZone.id, name: 'Maharani Set Display', description: 'Our flagship bridal necklace set', productIds: [productMap.get('maharani-bridal-necklace-set')!], position3d: { x: -15, y: 1.2, z: -22 }, position2d: { x: 12, y: 42 }, type: 'PRODUCT', isActive: true },
      { zoneId: bridalZone.id, name: 'Rani Haar Display', description: 'Traditional long necklace with emeralds', productIds: [productMap.get('rani-haar-polki-emeralds')!], position3d: { x: -18, y: 1.2, z: -18 }, position2d: { x: 18, y: 45 }, type: 'PRODUCT', isActive: true },
      { zoneId: diamondZone.id, name: 'Celestial Solitaire', description: '1.5ct GIA certified solitaire', productIds: [productMap.get('celestial-solitaire-ring')!], position3d: { x: 15, y: 1.2, z: -22 }, position2d: { x: 52, y: 42 }, type: 'PRODUCT', isActive: true },
      { zoneId: diamondZone.id, name: 'Diamond Tennis Bracelet', description: '3cttw flexible tennis bracelet', productIds: [productMap.get('diamond-tennis-bracelet')!], position3d: { x: 18, y: 1.2, z: -18 }, position2d: { x: 58, y: 45 }, type: 'PRODUCT', isActive: true },
      { zoneId: goldZone.id, name: 'Temple Necklace', description: 'Heritage Lakshmi motif necklace', productIds: [productMap.get('heritage-temple-necklace')!], position3d: { x: -15, y: 1.2, z: 22 }, position2d: { x: 12, y: 72 }, type: 'PRODUCT', isActive: true },
      { zoneId: goldZone.id, name: 'Antique Jhumkas', description: 'Bestselling antique finish earrings', productIds: [productMap.get('antique-gold-jhumka-earrings')!], position3d: { x: -12, y: 1.2, z: 18 }, position2d: { x: 18, y: 78 }, type: 'PRODUCT', isActive: true },
    ],
  });

  // Create floor plan
  console.log('📐 Creating floor plan...');
  await prisma.floorPlan.create({
    data: {
      name: 'AURELIA JEWELS Flagship Showroom',
      floor: 0,
      version: 1,
      width: 1000,
      height: 1000,
      scale: { pixelsPerMeter: 10, unit: 'm' },
      isPublished: true,
      publishedAt: new Date(),
      svgContent: `<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
        <!-- Ground Floor Plan -->
        <rect x="50" y="50" width="900" height="900" fill="none" stroke="#C9A24B" stroke-width="3"/>
        <!-- Zones will be rendered dynamically -->
      </svg>`,
      rooms: [
        { id: 'entrance', name: 'Entrance & Reception', x: 50, y: 50, width: 200, height: 150, type: 'reception' },
        { id: 'bridal', name: 'Bridal Zone', x: 50, y: 350, width: 300, height: 250, type: 'showroom' },
        { id: 'diamond', name: 'Diamond Zone', x: 500, y: 350, width: 300, height: 250, type: 'showroom' },
        { id: 'gold', name: 'Gold Zone', x: 50, y: 700, width: 300, height: 250, type: 'showroom' },
        { id: 'silver', name: 'Silver & Gifting', x: 500, y: 700, width: 300, height: 250, type: 'showroom' },
        { id: 'vip', name: 'VIP Lounge', x: 400, y: 50, width: 350, height: 200, type: 'lounge' },
        { id: 'cashier', name: 'Cashier', x: 300, y: 850, width: 250, height: 100, type: 'service' },
      ],
      doors: [
        { id: 'main', x: 500, y: 50, width: 100, swing: 'in', connects: ['entrance', 'outside'] },
        { id: 'bridal-entry', x: 200, y: 350, width: 80, swing: 'in', connects: ['entrance', 'bridal'] },
        { id: 'diamond-entry', x: 650, y: 350, width: 80, swing: 'in', connects: ['entrance', 'diamond'] },
      ],
      windows: [
        { id: 'facade-1', x: 50, y: 50, width: 400, height: 400, type: 'glass-facade' },
        { id: 'facade-2', x: 550, y: 50, width: 400, height: 400, type: 'glass-facade' },
      ],
      furniture: [
        { id: 'reception-desk', x: 250, y: 100, width: 100, height: 50, type: 'desk' },
        { id: 'vip-sofa-1', x: 450, y: 100, width: 120, height: 80, type: 'sofa' },
        { id: 'vip-sofa-2', x: 600, y: 100, width: 120, height: 80, type: 'sofa' },
        { id: 'cashier-counter', x: 350, y: 870, width: 150, height: 60, type: 'counter' },
      ],
      dimensions: [
        { id: 'width', start: { x: 50, y: 50 }, end: { x: 950, y: 50 }, label: '30m' },
        { id: 'depth', start: { x: 50, y: 50 }, end: { x: 50, y: 950 }, label: '30m' },
      ],
      legend: [
        { label: 'Showroom Zone', color: '#C9A24B', icon: 'square' },
        { label: 'Service Area', color: '#0F3D2E', icon: 'square' },
        { label: 'Staff Only', color: '#333333', icon: 'square' },
        { label: 'Entrance/Exit', color: '#B76E79', icon: 'door' },
        { label: 'Display Case', color: '#FFFFFF', icon: 'rectangle' },
      ],
      compass: { x: 900, y: 900, size: 80 },
    },
  });

  // Mezzanine floor plan
  await prisma.floorPlan.create({
    data: {
      name: 'AURELIA JEWELS Flagship Showroom - Mezzanine',
      floor: 1,
      version: 1,
      width: 1000,
      height: 1000,
      scale: { pixelsPerMeter: 10, unit: 'm' },
      isPublished: true,
      publishedAt: new Date(),
      svgContent: `<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
        <rect x="50" y="50" width="900" height="900" fill="none" stroke="#C9A24B" stroke-width="3"/>
      </svg>`,
      rooms: [
        { id: 'design-studio', name: 'Custom Design Studio', x: 100, y: 150, width: 350, height: 300, type: 'studio' },
        { id: 'testing-repair', name: 'Gold Testing & Repair', x: 550, y: 150, width: 300, height: 300, type: 'service' },
        { id: 'staff-area', name: 'Staff Area', x: 300, y: 550, width: 300, height: 250, type: 'staff' },
        { id: 'staircase', name: 'Staircase', x: 450, y: 50, width: 100, height: 100, type: 'circulation' },
      ],
      doors: [],
      windows: [],
      furniture: [],
      dimensions: [],
      legend: [],
      compass: { x: 900, y: 900, size: 80 },
    },
  });

  // ============================================
  // HOMEPAGE BANNERS
  // ============================================
  console.log('🖼️ Creating homepage banners...');
  await prisma.homepageBanner.createMany({
    data: [
      { title: 'Royal Heritage Collection', subtitle: 'Inspired by the grandeur of Indian royalty', image: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1920', mobileImage: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800', link: '/collections/royal-heritage', linkText: 'Explore Collection', position: 1, isActive: true, metadata: { animation: 'ken-burns', overlay: 'dark' } },
      { title: 'Celestial Diamonds', subtitle: 'Hand-selected for exceptional brilliance', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920', mobileImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800', link: '/collections/celestial-diamonds', linkText: 'View Diamonds', position: 2, isActive: true, metadata: { animation: 'parallax', overlay: 'light' } },
      { title: 'Bridal Splendor', subtitle: 'Heirloom pieces for your special day', image: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=1920', mobileImage: 'https://images.unsplash.com/photo-1603974719598-c0e4b08b4a7e?w=800', link: '/collections/bridal-splendor', linkText: 'Shop Bridal', position: 3, isActive: true, startDate: new Date('2024-10-01'), endDate: new Date('2025-03-31'), metadata: { animation: 'fade', overlay: 'rose' } },
    ],
  });

  // ============================================
  // BLOG POSTS
  // ============================================
  console.log('📝 Creating blog posts...');
  await prisma.blogPost.createMany({
    data: [
      {
        title: 'How to Choose the Perfect Engagement Ring',
        slug: 'how-to-choose-perfect-engagement-ring',
        excerpt: 'A comprehensive guide to selecting an engagement ring that symbolizes your unique love story.',
        content: `# How to Choose the Perfect Engagement Ring

Choosing an engagement ring is one of the most significant decisions you'll make. This guide will help you navigate the process with confidence.

## Understanding the 4Cs

The 4Cs—Cut, Color, Clarity, and Carat—are the universal standards for evaluating diamond quality.

### Cut
The most important C. A well-cut diamond reflects light beautifully, creating that signature sparkle.

### Color
Diamonds are graded from D (colorless) to Z (light yellow). For engagement rings, we recommend G-H for the best value.

### Clarity
Refers to the presence of inclusions. VS1-VS2 offers eye-clean appearance at a better price than flawless.

### Carat
Weight, not size. A well-cut 0.90ct can appear larger than a poorly cut 1.00ct.

## Setting Styles

- **Solitaire**: Timeless, focuses on the center stone
- **Halo**: Adds perceived size and sparkle
- **Three-Stone**: Symbolic, represents past/present/future
- **Pavé**: Maximum sparkle with accent diamonds

## Metal Choices

- **Platinum**: Most durable, naturally white, hypoallergenic
- **18K White Gold**: Bright white, requires rhodium plating
- **18K Yellow Gold**: Classic, warm, traditional
- **18K Rose Gold**: Romantic, vintage appeal

## Budget Considerations

The old "three months salary" rule is outdated. Set a budget that feels comfortable for your financial situation. Remember, the ring's meaning matters more than its price tag.

## AURELIA JEWELS Difference

Every diamond at AURELIA JEWELS is hand-selected, certified, and comes with our lifetime warranty. Visit our showroom for a personalized consultation.`,
        featuredImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
        authorId: admin.id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-01-15'),
        tags: ['engagement', 'guide', 'diamonds', 'education'],
        readingTime: 8,
        seoTitle: 'How to Choose the Perfect Engagement Ring | AURELIA JEWELS',
        seoDesc: 'Expert guide to selecting an engagement ring. Learn about the 4Cs, settings, metals, and budget.',
      },
      {
        title: 'Caring for Your Gold Jewellery: Expert Tips',
        slug: 'caring-for-gold-jewellery-expert-tips',
        excerpt: 'Keep your gold jewellery looking new for generations with these professional care tips.',
        content: `# Caring for Your Gold Jewellery

Gold is durable but requires proper care to maintain its beauty.

## Daily Care

- Remove before swimming, bathing, or exercising
- Apply perfumes and lotions before putting on jewellery
- Store pieces separately to prevent scratching

## Cleaning at Home

1. Mix warm water with mild dish soap
2. Soak for 15-20 minutes
3. Gently brush with soft toothbrush
4. Rinse and pat dry with lint-free cloth

## Professional Care

Visit AURELIA JEWELS annually for:
- Professional ultrasonic cleaning
- Prong and setting inspection
- Polishing and rhodium plating (white gold)

## Storage Tips

- Use the original AURELIA JEWELS pouch
- Keep away from direct sunlight
- Avoid extreme temperature changes

## When to Seek Professional Help

- Loose stones or prongs
- Broken clasps or chains
- Deep scratches or dents
- Discoloration that won't clean

Our master craftsmen can restore any piece to its original glory.`,
        featuredImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
        authorId: designer.id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-02-20'),
        tags: ['care', 'gold', 'maintenance', 'tips'],
        readingTime: 5,
        seoTitle: 'Gold Jewellery Care Guide | AURELIA JEWELS',
        seoDesc: 'Expert tips for cleaning, storing, and maintaining your gold jewellery for generations.',
      },
      {
        title: 'The Art of Kundan: A Timeless Tradition',
        slug: 'art-of-kundan-timeless-tradition',
        excerpt: 'Explore the centuries-old craft of Kundan jewellery making, from royal courts to modern brides.',
        content: `# The Art of Kundan

Kundan is one of India's oldest and most revered jewellery techniques, dating back to the Mughal era.

## History

Originating in the royal courts of Rajasthan and Gujarat, Kundan was patronized by maharajas and emperors. The technique reached its zenith during the Mughal period.

## The Process

1. **Ghaat**: Creating the gold framework
2. **Khudai**: Engraving and detailing
3. **Meenakari**: Enamel work on the reverse
4. **Jadai**: Setting uncut stones in gold foil
5. **Chillai**: Final polishing

## Why Kundan Endures

- No two pieces are identical
- Stones appear to float in gold
- Reverse is as beautiful as front
- Heirloom quality that lasts generations

## Modern Interpretations

Contemporary designers are reinventing Kundan with:
- Lighter frameworks for daily wear
- Fusion with diamond pavé
- Minimalist silhouettes
- Color combinations beyond traditional

## AURELIA JEWELS Kundan Collection

Our master artisans, trained in Jaipur's traditional workshops, create Kundan pieces that honor tradition while embracing modern aesthetics. Each piece takes 200-400 hours to complete.`,
        featuredImage: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=1200',
        authorId: designer.id,
        status: 'PUBLISHED',
        publishedAt: new Date('2024-03-10'),
        tags: ['kundan', 'tradition', 'craftsmanship', 'heritage', 'bridal'],
        readingTime: 7,
        seoTitle: 'The Art of Kundan Jewellery | AURELIA JEWELS',
        seoDesc: 'Discover the centuries-old Kundan craft - history, technique, and modern interpretations.',
      },
    ],
  });

  // Link blog posts to products
  const blogPosts = await prisma.blogPost.findMany({ where: { status: 'PUBLISHED' } });
  const products = await prisma.product.findMany({ take: 10 });
  
  for (const post of blogPosts) {
    const relatedProducts = faker.helpers.arrayElements(products, faker.number.int({ min: 3, max: 5 }));
    for (let i = 0; i < relatedProducts.length; i++) {
      await prisma.blogPostProduct.create({
        data: {
          postId: post.id,
          productId: relatedProducts[i].id,
          sortOrder: i,
        },
      });
    }
  }

  // ============================================
  // ORDERS & COMMERCE DATA
  // ============================================
  console.log('🛒 Creating orders and commerce data...');
  const variants = await prisma.productVariant.findMany({ take: 20 });
  const customerAddresses = await prisma.address.findMany({ where: { userId: { in: customers.map(c => c.id) } } });

  for (let i = 0; i < 30; i++) {
    const customer = faker.helpers.arrayElement(customers);
    const address = faker.helpers.arrayElement(customerAddresses.filter(a => a.userId === customer.id));
    const numItems = faker.number.int({ min: 1, max: 4 });
    const selectedVariants = faker.helpers.arrayElements(variants, numItems);
    
    const items = selectedVariants.map(v => ({
      variant: v,
      quantity: faker.number.int({ min: 1, max: 2 }),
    }));
    
    const subtotal = items.reduce((sum, item) => sum + Number(item.variant.price) * item.quantity, 0);
    const discountAmount = faker.number.int({ min: 0, max: Math.min(10000, subtotal * 0.1) });
    const shippingAmount = subtotal > 50000 ? 0 : 500;
    const taxAmount = Math.round((subtotal - discountAmount + shippingAmount) * 0.03 * 100) / 100;
    const total = subtotal - discountAmount + shippingAmount + taxAmount;
    
    const status = faker.helpers.weightedArrayElement([
      { value: OrderStatus.DELIVERED, weight: 40 },
      { value: OrderStatus.SHIPPED, weight: 15 },
      { value: OrderStatus.PROCESSING, weight: 15 },
      { value: OrderStatus.CONFIRMED, weight: 10 },
      { value: OrderStatus.CANCELLED, weight: 10 },
      { value: OrderStatus.RETURNED, weight: 5 },
      { value: OrderStatus.REFUNDED, weight: 5 },
    ]);
    
    const orderNumber = `AUR-${Date.now().toString(36).toUpperCase()}-${faker.string.alphanumeric(6).toUpperCase()}`;
    
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: customer.id,
        status,
        subtotal,
        discountAmount,
        shippingAmount,
        taxAmount,
        total,
        currency: 'INR',
        shippingAddress: {
          firstName: address.firstName,
          lastName: address.lastName,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
          phone: address.phone,
        },
        billingAddress: {
          firstName: address.firstName,
          lastName: address.lastName,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          city: address.city,
          state: address.state,
          postalCode: address.postalCode,
          country: address.country,
          phone: address.phone,
        },
        shippingMethod: shippingAmount > 0 ? 'Standard' : 'Free Shipping',
        trackingNumber: status !== OrderStatus.PENDING && status !== OrderStatus.CONFIRMED ? `TRK${faker.string.alphanumeric(12).toUpperCase()}` : null,
        trackingUrl: status !== OrderStatus.PENDING && status !== OrderStatus.CONFIRMED ? `https://tracking.example.com/TRK${faker.string.alphanumeric(12).toUpperCase()}` : null,
        estimatedDelivery: status !== OrderStatus.PENDING ? faker.date.soon({ days: 7 }) : null,
        deliveredAt: status === OrderStatus.DELIVERED ? faker.date.recent({ days: 30 }) : null,
        cancelledAt: status === OrderStatus.CANCELLED ? faker.date.recent({ days: 30 }) : null,
        cancellationReason: status === OrderStatus.CANCELLED ? 'Customer requested cancellation' : null,
        refundedAmount: status === OrderStatus.REFUNDED || status === OrderStatus.RETURNED ? total : 0,
        metadata: { couponCode: discountAmount > 0 ? 'WELCOME10' : null },
        items: {
          create: items.map(item => ({
            productId: item.variant.productId,
            variantId: item.variant.id,
            name: (await prisma.product.findUnique({ where: { id: item.variant.productId } }))?.name || 'Product',
            sku: item.variant.sku,
            metal: item.variant.metal,
            purity: item.variant.purity,
            size: item.variant.size,
            stoneType: item.variant.stoneType,
            stoneCarat: item.variant.stoneCarat,
            weightGrams: item.variant.weightGrams,
            unitPrice: item.variant.price,
            quantity: item.quantity,
            totalPrice: Number(item.variant.price) * item.quantity,
            makingCharges: item.variant.weightGrams ? Number(item.variant.weightGrams) * 500 : 0,
            gstAmount: Math.round(Number(item.variant.price) * item.quantity * 0.03 * 100) / 100,
          })),
        },
        statusHistory: {
          create: [
            { status: OrderStatus.PENDING, note: 'Order placed', changedBy: customer.id },
            { status: OrderStatus.CONFIRMED, note: 'Payment confirmed', changedBy: 'system' },
            ...(status !== OrderStatus.PENDING && status !== OrderStatus.CONFIRMED ? [
              { status: OrderStatus.PROCESSING, note: 'Order processing started', changedBy: staff.id },
            ] : []),
            ...(status === OrderStatus.SHIPPED || status === OrderStatus.DELIVERED ? [
              { status: OrderStatus.SHIPPED, note: 'Order shipped', changedBy: staff.id },
            ] : []),
            ...(status === OrderStatus.DELIVERED ? [
              { status: OrderStatus.DELIVERED, note: 'Order delivered', changedBy: 'courier' },
            ] : []),
            ...(status === OrderStatus.CANCELLED ? [
              { status: OrderStatus.CANCELLED, note: 'Order cancelled', changedBy: customer.id },
            ] : []),
            ...(status === OrderStatus.RETURNED ? [
              { status: OrderStatus.RETURNED, note: 'Return initiated', changedBy: customer.id },
            ] : []),
            ...(status === OrderStatus.REFUNDED ? [
              { status: OrderStatus.REFUNDED, note: 'Refund processed', changedBy: 'system' },
            ] : []),
          ],
        },
        payments: {
          create: {
            provider: faker.helpers.arrayElement([PaymentProvider.RAZORPAY, PaymentProvider.STRIPE]),
            providerPaymentId: `pay_${faker.string.alphanumeric(24)}`,
            amount: total,
            currency: 'INR',
            status: status === OrderStatus.CANCELLED || status === OrderStatus.REFUNDED ? PaymentStatus.REFUNDED : PaymentStatus.CAPTURED,
            method: faker.helpers.arrayElement(['UPI', 'CARD', 'NETBANKING', 'EMI']),
            capturedAt: new Date(),
            metadata: { orderId: orderNumber },
          },
        },
      },
    });

    // Create invoice for delivered orders
    if (status === OrderStatus.DELIVERED) {
      await prisma.invoice.create({
        data: {
          orderId: order.id,
          invoiceNumber: `INV-${orderNumber}`,
          pdfUrl: `https://cdn.aureliajewels.com/invoices/INV-${orderNumber}.pdf`,
          generatedAt: order.deliveredAt!,
          sentAt: order.deliveredAt!,
        },
      });
    }
  }

  // ============================================
  // REVIEWS
  // ============================================
  console.log('⭐ Creating reviews...');
  const deliveredOrders = await prisma.order.findMany({ 
    where: { status: OrderStatus.DELIVERED }, 
    include: { items: true },
    take: 20,
  });

  for (const order of deliveredOrders) {
    for (const item of order.items) {
      if (faker.datatype.boolean({ probability: 0.7 })) {
        const rating = faker.helpers.weightedArrayElement([
          { value: 5, weight: 45 },
          { value: 4, weight: 30 },
          { value: 3, weight: 15 },
          { value: 2, weight: 7 },
          { value: 1, weight: 3 },
        ]);
        
        await prisma.review.create({
          data: {
            productId: item.productId,
            userId: order.userId!,
            orderId: order.id,
            variantId: item.variantId,
            rating,
            title: rating >= 4 ? faker.helpers.arrayElement(['Absolutely stunning!', 'Exceeded expectations', 'Perfect!', 'Beautiful craftsmanship']) : faker.helpers.arrayElement(['Good but...', 'Average quality', 'Not as expected']),
            content: faker.lorem.paragraphs({ min: 1, max: 3 }),
            pros: rating >= 4 ? 'Excellent quality, beautiful design, fast delivery' : undefined,
            cons: rating < 4 ? 'Could be better' : undefined,
            images: faker.datatype.boolean() ? [faker.image.urlLoremFlickr({ category: 'jewelry' })] : [],
            isVerifiedPurchase: true,
            isApproved: true,
            helpfulCount: faker.number.int({ min: 0, max: 25 }),
          },
        });
      }
    }
  }

  // ============================================
  // APPOINTMENTS
  // ============================================
  console.log('📅 Creating appointments...');
  for (let i = 0; i < 25; i++) {
    const customer = faker.helpers.arrayElement(customers);
    const store = faker.helpers.arrayElement(stores);
    const scheduledAt = faker.date.between({ from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), to: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) });
    
    await prisma.appointment.create({
      data: {
        userId: customer.id,
        storeId: store.id,
        type: faker.helpers.arrayElement([AppointmentType.CONSULTATION, AppointmentType.DESIGN, AppointmentType.REPAIR, AppointmentType.GOLD_TESTING, AppointmentType.VIDEO_CALL]),
        status: scheduledAt < new Date() ? faker.helpers.arrayElement([AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED, AppointmentStatus.NO_SHOW]) : faker.helpers.arrayElement([AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED]),
        scheduledAt,
        durationMinutes: faker.helpers.arrayElement([30, 45, 60, 90]),
        confirmedAt: faker.datatype.boolean() ? faker.date.between({ from: new Date(scheduledAt.getTime() - 24 * 60 * 60 * 1000), to: scheduledAt }) : null,
        notes: faker.lorem.sentence(),
        assignedStaffId: faker.datatype.boolean() ? staff.id : null,
        products: faker.helpers.arrayElements(Array.from(productMap.values()), faker.number.int({ min: 0, max: 3 })),
        reminderSent: scheduledAt > new Date(),
      },
    });
  }

  // Staff schedules
  for (const store of stores) {
    for (let day = 0; day < 7; day++) {
      await prisma.staffSchedule.create({
        data: {
          userId: staff.id,
          storeId: store.id,
          dayOfWeek: day,
          startTime: day === 0 ? '11:00' : '10:00',
          endTime: day === 0 ? '19:00' : '20:00',
          isActive: true,
        },
      });
    }
  }

  // ============================================
  // CUSTOM REQUESTS
  // ============================================
  console.log('✨ Creating custom requests...');
  for (let i = 0; i < 10; i++) {
    const customer = faker.helpers.arrayElement(customers);
    const status = faker.helpers.weightedArrayElement([
      { value: CustomRequestStatus.SUBMITTED, weight: 20 },
      { value: CustomRequestStatus.UNDER_REVIEW, weight: 20 },
      { value: CustomRequestStatus.QUOTED, weight: 20 },
      { value: CustomRequestStatus.APPROVED, weight: 15 },
      { value: CustomRequestStatus.IN_PRODUCTION, weight: 10 },
      { value: CustomRequestStatus.READY, weight: 10 },
      { value: CustomRequestStatus.DELIVERED, weight: 5 },
    ]);
    
    const request = await prisma.customRequest.create({
      data: {
        requestNumber: `CRQ-${Date.now().toString(36).toUpperCase()}-${faker.string.alphanumeric(4).toUpperCase()}`,
        userId: customer.id,
        status,
        category: faker.helpers.arrayElement(['RING', 'NECKLACE', 'EARRINGS', 'BRACELET', 'PENDANT']),
        description: faker.lorem.paragraphs({ min: 2, max: 4 }),
        inspirationImages: [
          'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800',
          'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?w=800',
        ],
        budgetMin: 100000,
        budgetMax: 500000,
        preferredMetal: faker.helpers.arrayElement(['YELLOW_GOLD', 'WHITE_GOLD', 'ROSE_GOLD', 'PLATINUM']),
        preferredPurity: faker.helpers.arrayElement(['18K', '22K']),
        preferredStones: faker.helpers.arrayElements(['DIAMOND', 'RUBY', 'EMERALD', 'SAPPHIRE'], 2),
        occasion: faker.helpers.arrayElement(['ENGAGEMENT', 'ANNIVERSARY', 'BIRTHDAY', 'WEDDING', 'PERSONAL']),
        requiredBy: faker.date.future({ months: 3 }),
        quotedAmount: status !== CustomRequestStatus.SUBMITTED && status !== CustomRequestStatus.UNDER_REVIEW ? faker.number.int({ min: 150000, max: 400000 }) : null,
        quotedAt: status !== CustomRequestStatus.SUBMITTED && status !== CustomRequestStatus.UNDER_REVIEW ? faker.date.recent({ days: 30 }) : null,
        approvedAt: status === CustomRequestStatus.APPROVED || status === CustomRequestStatus.IN_PRODUCTION || status === CustomRequestStatus.READY || status === CustomRequestStatus.DELIVERED ? faker.date.recent({ days: 20 }) : null,
        productionStartedAt: status === CustomRequestStatus.IN_PRODUCTION || status === CustomRequestStatus.READY || status === CustomRequestStatus.DELIVERED ? faker.date.recent({ days: 10 }) : null,
        completedAt: status === CustomRequestStatus.READY || status === CustomRequestStatus.DELIVERED ? faker.date.recent({ days: 5 }) : null,
        deliveredAt: status === CustomRequestStatus.DELIVERED ? faker.date.recent({ days: 2 }) : null,
        assignedDesignerId: designer.id,
        notes: faker.lorem.sentence(),
      },
    });

    // Add messages
    await prisma.customRequestMessage.createMany({
      data: [
        { requestId: request.id, userId: customer.id, message: 'I would like to create a custom piece inspired by my grandmother\'s jewellery.', isInternal: false },
        { requestId: request.id, userId: designer.id, message: 'Thank you for reaching out. I\'d love to help you create something special. Let\'s schedule a consultation.', isInternal: false },
        ...(status !== CustomRequestStatus.SUBMITTED ? [{ requestId: request.id, userId: designer.id, message: 'Based on our discussion, here\'s the initial design concept and quote.', isInternal: false }] : []),
        ...(status === CustomRequestStatus.APPROVED || status === CustomRequestStatus.IN_PRODUCTION || status === CustomRequestStatus.READY || status === CustomRequestStatus.DELIVERED ? [{ requestId: request.id, userId: customer.id, message: 'The design looks perfect! Please proceed with production.', isInternal: false }] : []),
      ],
    });
  }

  // ============================================
  // NOTIFICATIONS
  // ============================================
  console.log('🔔 Creating notifications...');
  for (const customer of customers) {
    await prisma.notification.createMany({
      data: [
        { userId: customer.id, type: NotificationType.ORDER_PLACED, title: 'Order Confirmed', message: 'Your order has been placed successfully.', data: { orderId: 'ORD-123' }, actionUrl: '/account/orders/ORD-123', isRead: true, priority: 'NORMAL' },
        { userId: customer.id, type: NotificationType.PAYMENT_SUCCESS, title: 'Payment Successful', message: 'Your payment of ₹45,000 has been processed.', data: { amount: 45000 }, actionUrl: '/account/orders/ORD-123', isRead: true, priority: 'NORMAL' },
        { userId: customer.id, type: NotificationType.GOLD_RATE_ALERT, title: 'Gold Rate Alert', message: 'Gold prices have dropped by 0.5% today. Great time to buy!', data: { changePercent: -0.5 }, actionUrl: '/gold-rates', isRead: false, priority: 'HIGH' },
        { userId: customer.id, type: NotificationType.PROMOTIONAL, title: 'Festive Offer: 15% Off', message: 'Celebrate the season with 15% off on all diamond jewellery.', data: { couponCode: 'FESTIVE15' }, actionUrl: '/collections/diamond', isRead: false, priority: 'NORMAL' },
        { userId: customer.id, type: NotificationType.LOYALTY_POINTS, title: 'Points Earned!', message: 'You earned 4,500 loyalty points on your recent purchase.', data: { points: 4500 }, actionUrl: '/account/loyalty', isRead: false, priority: 'NORMAL' },
      ],
    });
  }

  // ============================================
  // WISHLISTS & CARTS
  // ============================================
  console.log('❤️ Creating wishlists and carts...');
  for (const customer of customers) {
    const wishlist = await prisma.wishlist.create({
      data: { userId: customer.id, name: 'My Wishlist' },
    });
    
    const wishlistProducts = faker.helpers.arrayElements(Array.from(productMap.values()), faker.number.int({ min: 3, max: 8 }));
    for (const productId of wishlistProducts) {
      const variant = await prisma.productVariant.findFirst({ where: { productId, isDefault: true } });
      if (variant) {
        await prisma.wishlistItem.create({
          data: { wishlistId: wishlist.id, productId, variantId: variant.id, notifyMe: faker.datatype.boolean() },
        });
      }
    }

    // Create cart for some customers
    if (faker.datatype.boolean({ probability: 0.5 })) {
      const cart = await prisma.cart.create({ data: { userId: customer.id } });
      const cartProducts = faker.helpers.arrayElements(Array.from(productMap.values()), faker.number.int({ min: 1, max: 3 }));
      for (const productId of cartProducts) {
        const variant = await prisma.productVariant.findFirst({ where: { productId, isDefault: true } });
        if (variant) {
          await prisma.cartItem.create({
            data: { cartId: cart.id, productId, variantId: variant.id, quantity: faker.number.int({ min: 1, max: 2 }), price: variant.price },
          });
        }
      }
    }
  }

  // ============================================
  // AUDIT LOGS
  // ============================================
  console.log('📋 Creating audit logs...');
  const actions = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'EXPORT'];
  const entities = ['USER', 'ORDER', 'PRODUCT', 'COUPON', 'CATEGORY'];
  
  for (let i = 0; i < 100; i++) {
    await prisma.auditLog.create({
      data: {
        userId: faker.helpers.arrayElement([...allUsers.map(u => u.id), null]),
        action: faker.helpers.arrayElement(actions),
        entityType: faker.helpers.arrayElement(entities),
        entityId: faker.string.alphanumeric(12),
        oldData: faker.datatype.boolean() ? { field: 'old value' } : null,
        newData: faker.datatype.boolean() ? { field: 'new value' } : null,
        ipAddress: faker.internet.ipv4(),
        userAgent: faker.internet.userAgent(),
        metadata: { source: 'admin-panel' },
        createdAt: faker.date.recent({ days: 90 }),
      },
    });
  }

  console.log('✅ Database seeding completed successfully!');
  console.log(`
📊 Seed Summary:
- Users: ${allUsers.length} (1 Super Admin, 1 Admin, 1 Staff, 1 Designer, 20 Customers)
- Categories: ${categoriesData.length}
- Collections: ${collections.length}
- Products: ${productData.length}
- Product Variants: ~${productData.length * 2}
- Gemstones: ${gemstones.length}
- Stores: ${stores.length}
- Showroom Zones: ${zones.length}
- Floor Plans: 2 (Ground + Mezzanine)
- Gold Rates: 30 days × 3 purities
- Silver Rates: 30 days
- Coupons: 5
- Blog Posts: 3
- Homepage Banners: 3
- Orders: 30
- Reviews: ~15
- Appointments: 25
- Custom Requests: 10
- Notifications: ${customers.length * 5}
- Audit Logs: 100
`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });