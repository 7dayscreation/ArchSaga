/**
 * ArchSaga Worldwide — Unified Platform State Engine (Frontend + Super Admin Sync)
 * Storage Key: archsagas_unified_platform_v3
 */

const UNIFIED_KEY = 'archsagas_unified_platform_v3';

const WORLD_GEO = {
  'ALL': { center: [24.0, 42.0], zoom: 2, cities: [] },
  'India': {
    center: [22.5, 75.5], zoom: 5,
    cities: ['Ahmedabad', 'Mumbai', 'Bengaluru', 'Vadodara'],
    polygon: [[23.06, 72.49], [23.06, 72.56], [23.01, 72.56], [23.01, 72.49]]
  },
  'United States': {
    center: [39.8, -96.5], zoom: 4,
    cities: ['New York', 'San Francisco'],
    polygon: [[40.75, -74.02], [40.75, -73.97], [40.70, -73.97], [40.70, -74.02]]
  },
  'United Kingdom': {
    center: [52.0, -0.5], zoom: 6,
    cities: ['London'],
    polygon: [[51.54, -0.15], [51.54, -0.08], [51.50, -0.08], [51.50, -0.15]]
  },
  'United Arab Emirates': {
    center: [25.20, 55.27], zoom: 10,
    cities: ['Dubai'],
    polygon: [[25.22, 55.24], [25.22, 55.33], [25.16, 55.33], [25.16, 55.24]]
  },
  'Singapore': {
    center: [1.32, 103.84], zoom: 11,
    cities: ['Singapore'],
    polygon: [[1.35, 103.80], [1.35, 103.88], [1.27, 103.88], [1.27, 103.80]]
  },
  'Japan': {
    center: [35.67, 139.71], zoom: 10,
    cities: ['Tokyo'],
    polygon: [[35.70, 139.68], [35.70, 139.75], [35.64, 139.75], [35.64, 139.68]]
  }
};

const CURRENCY_RATES_TO_USD = {
  'USD': { rate: 1.0, symbol: '$' },
  'INR': { rate: 0.012, symbol: '₹' },
  'GBP': { rate: 1.27, symbol: '£' },
  'AED': { rate: 0.272, symbol: 'AED ' },
  'SGD': { rate: 0.74, symbol: 'S$' },
  'EUR': { rate: 1.08, symbol: '€' },
  'JPY': { rate: 0.0067, symbol: '¥' }
};

const INITIAL_UNIFIED_STATE = {
  adminSession: {
    authenticated: true,
    adminName: 'Mehul Vyas',
    adminEmail: 'superadmin@archsagas.com',
    lastLogin: '2026-11-25 23:45 IST'
  },
  architects: [
    {
      id: 'arch-in-1',
      name: 'Studio Vastu & Form',
      principal: 'Ar. Aarav Mehta',
      regBoard: 'COA India',
      regNumber: 'CA/2014/64821',
      country: 'India',
      city: 'Ahmedabad',
      locality: 'Bodakdev, SG Highway',
      lat: 23.0385,
      lng: 72.5125,
      currency: 'INR',
      currencySymbol: '₹',
      feePerSqFt: 145,
      minBudgetLocal: 3500000,
      maxBudgetLocal: 25000000,
      minBudgetUSD: 42000,
      maxBudgetUSD: 300000,
      experienceYears: 12,
      completedProjects: 68,
      rating: 4.9,
      reviewsCount: 42,
      followers: 1420,
      status: 'Verified',
      featured: true,
      style: 'Tropical Modernism',
      typologies: ['Residential', 'Villa', 'Interior'],
      email: 'studio@vastuandform.in',
      tagline: 'Climate-responsive courtyard residences & exposed brick villas across Western India.',
      bio: 'Founded in Ahmedabad in 2014, Studio Vastu & Form crafts passive-cooled residences, exposed concrete villas, and serene spatial experiences rooted in material honesty.',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80'
      ],
      services: [
        { id: 'srv-101', title: 'Full Architectural Design & Execution', rate: '₹145 / sq.ft', duration: '6–14 Months', desc: 'Concept, 3D BIM modeling, municipal approvals, and site supervision.' },
        { id: 'srv-102', title: 'Turnkey Luxury Interior Architecture', rate: '₹110 / sq.ft', duration: '3–6 Months', desc: 'Bespoke furniture, lighting layout, and material palette curation.' }
      ],
      projects: [
        { id: 'prj-101', title: 'The Brick Courtyard House', location: 'Ambli, Ahmedabad, India', area: '6,400 sq.ft', budget: '₹1.85 Cr', year: '2025', category: 'Villa', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80' },
        { id: 'prj-102', title: 'Shivalik Sky Penthouse', location: 'Bodakdev, Ahmedabad, India', area: '4,200 sq.ft', budget: '₹95 Lakhs', year: '2024', category: 'Interior', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80' }
      ],
      reviews: [
        { author: 'Rohan Parikh', location: 'Ahmedabad, India', project: 'Ambli Courtyard Villa', rating: 5, text: 'Exceptional attention to natural light, passive cooling, and transparent BOQ milestones.' }
      ]
    },
    {
      id: 'arch-in-2',
      name: 'Samudra Spatial Lab',
      principal: 'Ar. Kabir Malhotra',
      regBoard: 'COA India',
      regNumber: 'CA/2011/51902',
      country: 'India',
      city: 'Mumbai',
      locality: 'Bandra West',
      lat: 19.0596,
      lng: 72.8295,
      currency: 'INR',
      currencySymbol: '₹',
      feePerSqFt: 240,
      minBudgetLocal: 6500000,
      maxBudgetLocal: 50000000,
      minBudgetUSD: 78000,
      maxBudgetUSD: 600000,
      experienceYears: 15,
      completedProjects: 92,
      rating: 4.9,
      reviewsCount: 64,
      followers: 2410,
      status: 'Verified',
      featured: false,
      style: 'Industrial Luxe',
      typologies: ['Residential', 'Commercial', 'Interior'],
      email: 'kabir@samudralab.in',
      tagline: 'High-density urban architecture, sea-facing penthouses, and flagship hospitality.',
      bio: 'Operating out of Bandra West, Samudra Spatial Lab specializes in coastal-resilient architecture and high-precision luxury interiors.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1000&q=80'
      ],
      services: [
        { id: 'srv-201', title: 'Luxury Sea-View Residence Architecture', rate: '₹240 / sq.ft', duration: '5–9 Months', desc: 'Bespoke structural glazing, custom brass joinery, and smart home integration.' }
      ],
      projects: [
        { id: 'prj-201', title: 'Pali Hill Cantilevered Loft', location: 'Bandra, Mumbai, India', area: '3,800 sq.ft', budget: '₹2.4 Cr', year: '2025', category: 'Residential', image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80' }
      ],
      reviews: [
        { author: 'Devika Singhania', location: 'Mumbai, India', project: 'Sea-Breeze Duplex', rating: 5, text: 'Precision detailing and seamless BMC approval handling.' }
      ]
    },
    {
      id: 'arch-us-1',
      name: 'Hudson & Timber Architects',
      principal: 'Elena Vance, FAIA',
      regBoard: 'NCARB / AIA USA',
      regNumber: 'NY-039812',
      country: 'United States',
      city: 'New York',
      locality: 'SoHo, Manhattan',
      lat: 40.7233,
      lng: -74.0030,
      currency: 'USD',
      currencySymbol: '$',
      feePerSqFt: 28,
      minBudgetLocal: 250000,
      maxBudgetLocal: 3500000,
      minBudgetUSD: 250000,
      maxBudgetUSD: 3500000,
      experienceYears: 16,
      completedProjects: 84,
      rating: 4.9,
      reviewsCount: 59,
      followers: 3180,
      status: 'Verified',
      featured: true,
      style: 'Minimalist Contemporary',
      typologies: ['Residential', 'Commercial', 'Interior'],
      email: 'elena@hudsontimber.com',
      tagline: 'Mass-timber residential lofts, adaptive reuse brownstones, and net-zero commercial spaces.',
      bio: 'New York-based architectural studio specializing in mass timber structural systems, historic brownstone transformations, and daylight-driven interiors.',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80'
      ],
      services: [
        { id: 'srv-us1', title: 'Full Architectural & NYC DOB Permitting', rate: '$28 / sq.ft', duration: '8–16 Months', desc: 'Schematic design, DOB filings, structural coordination, and construction administration.' }
      ],
      projects: [
        { id: 'prj-us1', title: 'Crosby Street Cast-Iron Loft', location: 'SoHo, New York, USA', area: '4,100 sq.ft', budget: '$1.45M', year: '2025', category: 'Residential', image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80' }
      ],
      reviews: [
        { author: 'Marcus Sterling', location: 'New York, USA', project: 'Tribeca Penthouse', rating: 5, text: 'Elena navigated Landmark Preservation approvals effortlessly and delivered a warm timber sanctuary.' }
      ]
    },
    {
      id: 'arch-uk-1',
      name: 'Thames & Portland Practice',
      principal: 'Oliver Sterling, RIBA',
      regBoard: 'RIBA / ARB UK',
      regNumber: 'ARB-089412D',
      country: 'United Kingdom',
      city: 'London',
      locality: 'Clerkenwell, EC1',
      lat: 51.5238,
      lng: -0.1053,
      currency: 'GBP',
      currencySymbol: '£',
      feePerSqFt: 24,
      minBudgetLocal: 180000,
      maxBudgetLocal: 2500000,
      minBudgetUSD: 228000,
      maxBudgetUSD: 3175000,
      experienceYears: 14,
      completedProjects: 73,
      rating: 4.8,
      reviewsCount: 47,
      followers: 2290,
      status: 'Verified',
      featured: false,
      style: 'Neo-Vernacular',
      typologies: ['Residential', 'Commercial', 'Interior'],
      email: 'studio@thamesportland.co.uk',
      tagline: 'Heritage conservation, Passivhaus townhouses, and cultural galleries across Greater London.',
      bio: 'RIBA Chartered Practice delivering low-embodied-carbon extensions, Grade-II listed refurbishments, and bespoke commercial headquarters.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1000&q=80'
      ],
      services: [
        { id: 'srv-uk1', title: 'RIBA Stages 1–6 Full Architectural Service', rate: '£24 / sq.ft', duration: '7–14 Months', desc: 'Feasibility, planning permission, technical design, tender, and contract administration.' }
      ],
      projects: [
        { id: 'prj-uk1', title: 'Islington Courtyard Townhouse', location: 'London, UK', area: '3,200 sq.ft', budget: '£920K', year: '2025', category: 'Residential', image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80' }
      ],
      reviews: []
    },
    {
      id: 'arch-ae-1',
      name: 'Dune & Alabaster Studio',
      principal: 'Ar. Tariq Al-Mansoori',
      regBoard: 'Dubai Municipality / RIBA Gulf',
      regNumber: 'DM-ARC-7741',
      country: 'United Arab Emirates',
      city: 'Dubai',
      locality: 'Dubai Design District (d3)',
      lat: 25.1865,
      lng: 55.2995,
      currency: 'AED',
      currencySymbol: 'AED ',
      feePerSqFt: 85,
      minBudgetLocal: 1200000,
      maxBudgetLocal: 18000000,
      minBudgetUSD: 326000,
      maxBudgetUSD: 4900000,
      experienceYears: 13,
      completedProjects: 61,
      rating: 4.9,
      reviewsCount: 38,
      followers: 2850,
      status: 'Verified',
      featured: true,
      style: 'Industrial Luxe',
      typologies: ['Villa', 'Commercial', 'Interior'],
      email: 'tariq@dunealabaster.ae',
      tagline: 'Ultra-luxury waterfront villas, desert pavilions, and flagship hospitality destinations.',
      bio: 'Headquartered in Dubai Design District, Dune & Alabaster merges desert solar shading geometry with monolithic travertine and bronze detailing.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80'
      ],
      services: [
        { id: 'srv-ae1', title: 'Bespoke Villa Architecture & Authority NOC', rate: 'AED 85 / sq.ft', duration: '9–18 Months', desc: 'Concept masterplan, Trakhees/DM approvals, interior architecture, and landscape.' }
      ],
      projects: [
        { id: 'prj-ae1', title: 'Jumeirah Bay Travertine Villa', location: 'Dubai, UAE', area: '11,500 sq.ft', budget: 'AED 9.4M', year: '2026', category: 'Villa', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80' }
      ],
      reviews: []
    },
    {
      id: 'arch-sg-1',
      name: 'Merlion Biophilic Architects',
      principal: 'Ar. Wei Lin Tan',
      regBoard: 'BOA Singapore',
      regNumber: 'BOA-4192',
      country: 'Singapore',
      city: 'Singapore',
      locality: 'Tanjong Pagar',
      lat: 1.2762,
      lng: 103.8458,
      currency: 'SGD',
      currencySymbol: 'S$',
      feePerSqFt: 32,
      minBudgetLocal: 300000,
      maxBudgetLocal: 4500000,
      minBudgetUSD: 222000,
      maxBudgetUSD: 3330000,
      experienceYears: 11,
      completedProjects: 52,
      rating: 4.9,
      reviewsCount: 34,
      followers: 1960,
      status: 'Pending License',
      featured: false,
      style: 'Biophilic & Sustainable',
      typologies: ['Villa', 'Residential', 'Commercial'],
      email: 'weilin@merlionarch.sg',
      tagline: 'Sky-garden Good Class Bungalows, tropical facades, and Green Mark Platinum workplaces.',
      bio: 'Singapore practice integrating lush vertical sky terraces, cross-ventilated atriums, and tropical timber louvers.',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1000&q=80'
      ],
      services: [
        { id: 'srv-sg1', title: 'Tropical Residence & URA Submission', rate: 'S$32 / sq.ft', duration: '8–15 Months', desc: 'Architectural design, URA/BCA submissions, and Green Mark sustainability consultancy.' }
      ],
      projects: [
        { id: 'prj-sg1', title: 'Bukit Timah Canopy House', location: 'Singapore', area: '6,800 sq.ft', budget: 'S$2.6M', year: '2025', category: 'Villa', image: 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=900&q=80' }
      ],
      reviews: []
    },
    {
      id: 'arch-jp-1',
      name: 'Kengo & Cedar Atelier',
      principal: 'Kenji Takahashi, JIA',
      regBoard: 'JIA Japan (1st Class)',
      regNumber: 'JIA-310984',
      country: 'Japan',
      city: 'Tokyo',
      locality: 'Aoyama, Minato-ku',
      lat: 35.6655,
      lng: 139.7124,
      currency: 'JPY',
      currencySymbol: '¥',
      feePerSqFt: 3800,
      minBudgetLocal: 35000000,
      maxBudgetLocal: 450000000,
      minBudgetUSD: 234000,
      maxBudgetUSD: 3015000,
      experienceYears: 15,
      completedProjects: 79,
      rating: 5.0,
      reviewsCount: 51,
      followers: 3420,
      status: 'Verified',
      featured: true,
      style: 'Minimalist Contemporary',
      typologies: ['Residential', 'Commercial', 'Interior'],
      email: 'takahashi@kengocedar.jp',
      tagline: 'Seismic-engineered Hinoki timber residences, micro-urban homes, and serene tea pavilions.',
      bio: 'Tokyo studio combining traditional Japanese joinery with seismic base-isolation engineering and minimalist concrete forms.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80'
      ],
      services: [
        { id: 'srv-jp1', title: 'Custom Timber & Seismic Architecture', rate: '¥3,800 / sq.ft', duration: '8–14 Months', desc: 'Full architectural design, structural seismic modeling, and master craftsman supervision.' }
      ],
      projects: [
        { id: 'prj-jp1', title: 'Yoyogi Cedar & Concrete Residence', location: 'Shibuya, Tokyo, Japan', area: '2,900 sq.ft', budget: '¥145M', year: '2026', category: 'Residential', image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80' }
      ],
      reviews: []
    }
  ],
  newsArticles: [
    {
      id: 'NWS-501',
      title: 'Passive Cooling & Exposed Brick: India’s New Courtyard Architecture Wave',
      category: 'Sustainability',
      country: 'India',
      cityTag: 'Ahmedabad',
      author: 'ArchSaga India Desk',
      readTime: '6 min read',
      status: 'Published',
      publishedAt: '2026-11-24',
      cover: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      summary: 'How Indian studios are reviving lime plaster, deep overhangs, and central courtyards to cut residential cooling loads by 35%.'
    },
    {
      id: 'NWS-502',
      title: 'Mass Timber & Adaptive Reuse: New York’s 2027 Zoning & Design Shifts',
      category: 'Policy & Codes',
      country: 'United States',
      cityTag: 'New York',
      author: 'Elena Vance, FAIA',
      readTime: '7 min read',
      status: 'Published',
      publishedAt: '2026-11-23',
      cover: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80',
      summary: 'Cross-laminated timber mid-rises and office-to-residential conversions are reshaping architectural fee benchmarks across North America.'
    },
    {
      id: 'NWS-503',
      title: 'Passivhaus Retrofits & Heritage Conservation in Greater London',
      category: 'Residential Design',
      country: 'United Kingdom',
      cityTag: 'London',
      author: 'Oliver Sterling, RIBA',
      readTime: '5 min read',
      status: 'Published',
      publishedAt: '2026-11-21',
      cover: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1000&q=80',
      summary: 'Balancing Victorian masonry preservation with triple-glazed thermal envelopes under updated UK Building Safety regulations.'
    },
    {
      id: 'NWS-504',
      title: 'Desert Solar Geometry & Waterfront Villas in Dubai Design District',
      category: 'Luxury & Hospitality',
      country: 'United Arab Emirates',
      cityTag: 'Dubai',
      author: 'Ar. Tariq Al-Mansoori',
      readTime: '6 min read',
      status: 'Published',
      publishedAt: '2026-11-19',
      cover: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80',
      summary: 'Perforated travertine mashrabiyas and shaded micro-climates define the next generation of Gulf coastal residences.'
    },
    {
      id: 'NWS-505',
      title: 'Sky Terraces & Green Mark Platinum: Singapore’s Biophilic Blueprint',
      category: 'Sustainability',
      country: 'Singapore',
      cityTag: 'Singapore',
      author: 'Ar. Wei Lin Tan',
      readTime: '5 min read',
      status: 'Published',
      publishedAt: '2026-11-17',
      cover: 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1000&q=80',
      summary: 'Vertical greenery ratios and monsoon rainwater harvesting strategies in contemporary Southeast Asian bungalows.'
    },
    {
      id: 'NWS-506',
      title: 'Seismic Hinoki Joinery & Compact Urban Living in Tokyo',
      category: 'Materials & Tech',
      country: 'Japan',
      cityTag: 'Tokyo',
      author: 'Kenji Takahashi, JIA',
      readTime: '8 min read',
      status: 'Published',
      publishedAt: '2026-11-15',
      cover: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80',
      summary: 'Precision Japanese wood joinery paired with modern base-isolation dampers for narrow urban plots.'
    },
    {
      id: 'NWS-507',
      title: 'Global Architectural Fee Benchmarks 2027: Comparing 12 World Capitals',
      category: 'Fee Benchmarks',
      country: 'Global',
      cityTag: 'Worldwide',
      author: 'ArchSaga Research Lab',
      readTime: '9 min read',
      status: 'Published',
      publishedAt: '2026-11-25',
      cover: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
      summary: 'A cross-border comparison of per-square-foot architectural design fees across New York, London, Dubai, Tokyo, Singapore, and Ahmedabad.'
    }
  ],
  inquiries: [
    {
      id: 'inq-101',
      architectId: 'arch-in-1',
      clientName: 'Vikramaditya Jadeja',
      clientEmail: 'vikram@example.com',
      clientPhone: '+91 98795 11223',
      country: 'India',
      city: 'Ahmedabad',
      typology: 'Villa',
      budgetDisplay: '₹1.40 Cr',
      areaSqFt: 4800,
      message: 'Looking for an architect for a 4BHK contemporary courtyard villa near Shilaj Ring Road.',
      status: 'New',
      createdAt: '2026-11-24'
    }
  ],
  tickets: [
    {
      id: 'TKT-8104',
      senderName: 'Ar. Wei Lin Tan (Merlion Biophilic)',
      senderType: 'Architect Studio • Singapore',
      email: 'weilin@merlionarch.sg',
      subject: 'BOA Singapore Practicing Certificate Audit & Currency Display',
      priority: 'High',
      status: 'Open',
      createdAt: '2026-11-25 15:10',
      messages: [
        { from: 'User', text: 'We submitted our 2026 Board of Architects (BOA) Singapore certificate. Please verify our badge so we appear in the SGD smart match tier.', time: '15:10' }
      ]
    },
    {
      id: 'TKT-8102',
      senderName: 'Elena Vance, FAIA (New York)',
      senderType: 'Architect Studio • United States',
      email: 'elena@hudsontimber.com',
      subject: 'NCARB Reciprocity Tag & Manhattan Map Pin Coordinates',
      priority: 'Medium',
      status: 'In Progress',
      createdAt: '2026-11-24 19:20',
      messages: [
        { from: 'User', text: 'Can you add our NCARB certificate tag alongside our New York State license?', time: '19:20' },
        { from: 'Super Admin', text: 'Updated your registration board label to NCARB / AIA USA.', time: '19:45' }
      ]
    }
  ],
  broadcasts: [
    {
      id: 'BRC-302',
      title: '2027 Worldwide Architecture & Fee Index Submissions Open — Update your statutory license & sq.ft rates',
      audience: 'All Global Studios',
      countryFilter: 'Worldwide (All Countries)',
      channels: ['In-App Banner', 'Global Email Digest'],
      recipientsCount: 840,
      openRate: '81.6%',
      status: 'Sent',
      activeBanner: true,
      sentAt: '2026-11-24 12:00',
      body: 'Update your regional licensing credentials (COA, AIA, RIBA, BOA, JIA, BAK) and 2027 per-square-foot rates before December 15.'
    }
  ],
  notifications: [
    { id: 'NTF-701', category: 'Verification', title: 'Singapore Studio Pending BOA License Audit', detail: 'Merlion Biophilic Architects submitted BOA-4192 for global verification.', time: '12 mins ago', read: false },
    { id: 'NTF-702', category: 'Security', title: 'Root Super Admin 2FA Authenticated', detail: 'OTP + Authenticator TOTP verified for superadmin@archsagas.com.', time: '35 mins ago', read: false },
    { id: 'NTF-703', category: 'Support', title: 'High-Priority Ticket #TKT-8104 (Singapore)', detail: 'BOA certificate verification requested by Ar. Wei Lin Tan.', time: '1 hour ago', read: false }
  ],
  auditLogs: [
    { id: 'AUD-912', actor: 'Mehul Vyas (Root)', action: 'Verified OTP + TOTP 2FA Login', ip: '103.240.168.42', time: '2026-11-25 23:45:05' },
    { id: 'AUD-911', actor: 'Mehul Vyas (Root)', action: 'Dispatched Global Broadcast #BRC-302', ip: '103.240.168.42', time: '2026-11-24 12:00:14' }
  ],
  followedIds: ['arch-in-1', 'arch-us-1'],
  savedIds: ['arch-in-1', 'arch-us-1'],
  currentArchitectId: null,
  bannerDismissed: false
};

function getUnifiedState() {
  const raw = localStorage.getItem(UNIFIED_KEY);
  if (!raw) {
    localStorage.setItem(UNIFIED_KEY, JSON.stringify(INITIAL_UNIFIED_STATE));
    return JSON.parse(JSON.stringify(INITIAL_UNIFIED_STATE));
  }
  return JSON.parse(raw);
}

function saveUnifiedState(state) {
  localStorage.setItem(UNIFIED_KEY, JSON.stringify(state));
}

function getArchitectById(id) {
  const state = getUnifiedState();
  return state.architects.find(a => a.id === id) || state.architects[0];
}

function formatBudgetRange(arch) {
  const sym = arch.currencySymbol || '$';
  if (arch.currency === 'INR') {
    return `₹${(arch.minBudgetLocal / 100000).toFixed(0)}L – ₹${(arch.maxBudgetLocal / 100000).toFixed(0)}L`;
  }
  if (arch.currency === 'JPY') {
    return `¥${(arch.minBudgetLocal / 1000000).toFixed(0)}M – ¥${(arch.maxBudgetLocal / 1000000).toFixed(0)}M`;
  }
  const fmt = (n) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : `${(n / 1000).toFixed(0)}K`;
  return `${sym}${fmt(arch.minBudgetLocal)} – ${sym}${fmt(arch.maxBudgetLocal)}`;
}

function toggleFollowArchitect(archId) {
  const state = getUnifiedState();
  const idx = state.followedIds.indexOf(archId);
  const arch = state.architects.find(a => a.id === archId);
  let following = false;
  if (idx === -1) {
    state.followedIds.push(archId);
    if (arch) arch.followers += 1;
    following = true;
  } else {
    state.followedIds.splice(idx, 1);
    if (arch && arch.followers > 0) arch.followers -= 1;
    following = false;
  }
  saveUnifiedState(state);
  return { following, followers: arch ? arch.followers : 0 };
}

function toggleSaveArchitect(archId) {
  const state = getUnifiedState();
  const idx = state.savedIds.indexOf(archId);
  let saved = false;
  if (idx === -1) {
    state.savedIds.push(archId);
    saved = true;
  } else {
    state.savedIds.splice(idx, 1);
    saved = false;
  }
  saveUnifiedState(state);
  return saved;
}

function showToast(message) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i data-lucide="check-circle-2" style="width:18px;height:18px;color:#10B981;"></i><span>${message}</span>`;
  container.appendChild(toast);
  if (window.lucide) lucide.createIcons();
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 3200);
}

/* ============================================================================
   FRONTEND SHARED SHELL (Broadcast Ribbon + Top Navbar + Shortlist & Support Modals)
   ============================================================================ */
function renderFrontendShell(activePage) {
  const state = getUnifiedState();
  const loggedInArch = state.currentArchitectId
    ? state.architects.find(a => a.id === state.currentArchitectId)
    : null;
  const activeBanner = !state.bannerDismissed && state.broadcasts.find(b => b.activeBanner);

  const navEl = document.getElementById('globalNavbar');
  if (!navEl) return;

  navEl.innerHTML = `
    ${activeBanner ? `
      <div class="broadcast-ribbon" id="topBroadcastBanner">
        <div class="broadcast-ribbon-inner">
          <span class="badge badge-verified">Announcement</span>
          <span><strong>${activeBanner.title}</strong> (${activeBanner.countryFilter})</span>
        </div>
        <button onclick="dismissBroadcastBanner()" style="background:none;border:none;color:#fff;cursor:pointer;font-size:14px;">✕</button>
      </div>
    ` : ''}

    <header class="topbar">
      <a href="index.html" class="brand">
        <div class="brand-mark"><i data-lucide="globe" style="width:18px;height:18px;"></i></div>
        <span>ArchSaga</span>
        <span class="badge badge-muted" style="font-size:10.5px;">Worldwide</span>
      </a>

      <nav class="nav-links">
        <a href="index.html" class="nav-link ${activePage === 'explore' ? 'active' : ''}">Explore World</a>
        <a href="smart-match.html" class="nav-link ${activePage === 'match' ? 'active' : ''}">Smart Match</a>
        <a href="news.html" class="nav-link ${activePage === 'news' ? 'active' : ''}">News & Journal</a>
        <a href="architect-profile.html?id=arch-in-1" class="nav-link ${activePage === 'profile' ? 'active' : ''}">Studios</a>
        <a href="auth.html" class="nav-link ${activePage === 'auth' ? 'active' : ''}">Register Practice</a>
        <a href="dashboard.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">Studio Dashboard</a>
      </nav>

      <div class="nav-actions">
        <button onclick="openShortlistModal()" class="btn btn-secondary btn-sm">
          <i data-lucide="heart" style="width:14px;height:14px;color:#EF4444;"></i>
          <span>Shortlist (<span id="navShortlistCount">${state.savedIds.length}</span>)</span>
        </button>
        <button onclick="openSupportModal()" class="btn btn-secondary btn-sm" title="Raise Support Ticket">
          <i data-lucide="life-buoy" style="width:14px;height:14px;"></i>
        </button>
        ${loggedInArch ? `
          <a href="dashboard.html" class="btn btn-primary btn-sm">
            <img src="${loggedInArch.avatar}" alt="" style="width:20px;height:20px;border-radius:50%;object-fit:cover;">
            ${loggedInArch.name}
          </a>
        ` : `
          <a href="auth.html" class="btn btn-primary btn-sm">Studio Login</a>
        `}
      </div>
    </header>

    <!-- Shortlist Comparison Modal -->
    <div id="shortlistModal" class="modal-backdrop">
      <div class="card" style="max-width:860px;width:100%;max-height:85vh;overflow-y:auto;padding:26px;" id="shortlistModalContent"></div>
    </div>

    <!-- Frontend Support Ticket Modal (Syncs directly to Super Admin Support Desk!) -->
    <div id="frontendSupportModal" class="modal-backdrop">
      <div class="card" style="max-width:520px;width:100%;padding:26px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:18px;font-weight:800;">ArchSaga Global Support Desk</h3>
          <button class="btn btn-secondary btn-sm" onclick="closeSupportModal()">✕</button>
        </div>
        <p style="font-size:13px;color:var(--ink-secondary);margin-bottom:16px;">Need help with statutory license verification, map pin coordinates, or project quotes? Your ticket routes directly to Super Admin.</p>
        <form id="feSupportForm">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Your Name / Studio *</label>
              <input type="text" id="supSenderName" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="form-label">Account Role</label>
              <select id="supSenderType" class="form-control">
                <option value="Homeowner Client">Homeowner / Developer</option>
                <option value="Architect Studio">Architect Studio</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Email Address *</label>
            <input type="email" id="supSenderEmail" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label">Subject *</label>
            <input type="text" id="supSubject" class="form-control" placeholder="e.g. License Verification or Map Pin Update" required />
          </div>
          <div class="form-group">
            <label class="form-label">Details *</label>
            <textarea id="supMessage" class="form-control" rows="3" required></textarea>
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Submit Support Ticket</button>
        </form>
      </div>
    </div>
  `;

  document.getElementById('feSupportForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = getUnifiedState();
    const newId = 'TKT-' + Math.floor(8200 + Math.random() * 1700);
    s.tickets.unshift({
      id: newId,
      senderName: document.getElementById('supSenderName').value.trim(),
      senderType: document.getElementById('supSenderType').value,
      email: document.getElementById('supSenderEmail').value.trim(),
      subject: document.getElementById('supSubject').value.trim(),
      priority: 'High',
      status: 'Open',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      messages: [{ from: 'User', text: document.getElementById('supMessage').value.trim(), time: 'Just now' }]
    });
    s.notifications.unshift({
      id: 'NTF-' + Math.floor(800 + Math.random() * 199),
      category: 'Support',
      title: `New Frontend Ticket ${newId}`,
      detail: `${document.getElementById('supSubject').value.trim()} (${document.getElementById('supSenderName').value.trim()})`,
      time: 'Just now',
      read: false
    });
    saveUnifiedState(s);
    e.target.reset();
    closeSupportModal();
    showToast(`Support ticket ${newId} created! Super Admin notified.`);
  });

  if (window.lucide) lucide.createIcons();
}

function dismissBroadcastBanner() {
  const s = getUnifiedState();
  s.bannerDismissed = true;
  saveUnifiedState(s);
  const el = document.getElementById('topBroadcastBanner');
  if (el) el.remove();
}

function openShortlistModal() {
  const s = getUnifiedState();
  const saved = s.architects.filter(a => s.savedIds.includes(a.id));
  const box = document.getElementById('shortlistModalContent');
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
      <div>
        <h3 style="font-size:20px;font-weight:800;">Shortlisted Studios Side-by-Side (${saved.length})</h3>
        <p style="font-size:13px;color:var(--ink-secondary);">Compare fees, licensing boards, and experience before sending briefs.</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="closeShortlistModal()">Close ✕</button>
    </div>
    ${saved.length === 0 ? '<p style="color:var(--ink-secondary);padding:20px 0;">No studios saved yet. Click the heart icon on any studio card to compare them here.</p>' : `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Studio</th>
              <th>Location</th>
              <th>License Board</th>
              <th>Base Fee</th>
              <th>Scope</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${saved.map(a => `
              <tr>
                <td><strong>${a.name}</strong><div style="font-size:12px;color:var(--ink-secondary);">${a.principal}</div></td>
                <td>${a.city}, ${a.country}</td>
                <td><span class="badge badge-verified">${a.regBoard}</span></td>
                <td><strong>${a.currencySymbol}${a.feePerSqFt.toLocaleString()}/sq.ft</strong></td>
                <td>${formatBudgetRange(a)}</td>
                <td><a href="architect-profile.html?id=${a.id}" class="btn btn-primary btn-sm">Send Brief</a></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `}
  `;
  document.getElementById('shortlistModal').style.display = 'grid';
}

function closeShortlistModal() {
  document.getElementById('shortlistModal').style.display = 'none';
}

function openSupportModal() {
  document.getElementById('frontendSupportModal').style.display = 'grid';
}

function closeSupportModal() {
  document.getElementById('frontendSupportModal').style.display = 'none';
}

/* ============================================================================
   SUPER ADMIN SHARED LAYOUT (Reads/Writes the exact same Unified State!)
   ============================================================================ */
function requireAdminAuth() {
  const s = getUnifiedState();
  if (!s.adminSession.authenticated) {
    window.location.href = 'login.html';
  }
}

function adminLogout() {
  const s = getUnifiedState();
  s.adminSession.authenticated = false;
  saveUnifiedState(s);
  window.location.href = 'login.html';
}

function renderAdminLayout(activeKey, pageTitle, pageSubtitle) {
  requireAdminAuth();
  const state = getUnifiedState();
  const unreadCount = state.notifications.filter(n => !n.read).length;
  const openTickets = state.tickets.filter(t => t.status !== 'Resolved').length;

  const sidebarEl = document.getElementById('adminSidebar');
  const topbarEl = document.getElementById('adminTopbar');

  if (sidebarEl) {
    sidebarEl.innerHTML = `
      <div>
        <a href="dashboard.html" class="brand" style="padding:0 8px 18px;border-bottom:1px solid var(--border-subtle);margin-bottom:18px;">
          <div class="brand-mark"><i data-lucide="shield" style="width:18px;height:18px;"></i></div>
          <div>
            <div>ArchSaga</div>
            <div style="font-size:11px;font-weight:600;color:var(--ink-secondary);">Worldwide Super Admin</div>
          </div>
        </a>

        <div class="nav-section-label">Global Operations</div>
        <a href="dashboard.html" class="side-link ${activeKey === 'dashboard' ? 'active' : ''}">
          <span class="side-link-left"><i data-lucide="layout-grid" style="width:16px;height:16px;"></i> Global Overview</span>
        </a>
        <a href="studios.html" class="side-link ${activeKey === 'studios' ? 'active' : ''}">
          <span class="side-link-left"><i data-lucide="building-2" style="width:16px;height:16px;"></i> Global Studios</span>
          <span class="badge ${activeKey === 'studios' ? 'badge-muted' : 'badge-dark'}">${state.architects.length}</span>
        </a>

        <div class="nav-section-label">Support, Alerts & News</div>
        <a href="support.html" class="side-link ${activeKey === 'support' ? 'active' : ''}">
          <span class="side-link-left"><i data-lucide="life-buoy" style="width:16px;height:16px;"></i> Support Desk</span>
          ${openTickets > 0 ? `<span class="badge badge-rose">${openTickets}</span>` : ''}
        </a>
        <a href="broadcast.html" class="side-link ${activeKey === 'broadcast' ? 'active' : ''}">
          <span class="side-link-left"><i data-lucide="megaphone" style="width:16px;height:16px;"></i> Broadcast Center</span>
        </a>
        <a href="notifications.html" class="side-link ${activeKey === 'notifications' ? 'active' : ''}">
          <span class="side-link-left"><i data-lucide="bell" style="width:16px;height:16px;"></i> Notifications</span>
          ${unreadCount > 0 ? `<span class="badge badge-amber">${unreadCount}</span>` : ''}
        </a>
        <a href="news.html" class="side-link ${activeKey === 'news' ? 'active' : ''}">
          <span class="side-link-left"><i data-lucide="newspaper" style="width:16px;height:16px;"></i> Country & Category News</span>
        </a>

        <div class="nav-section-label">Security & Live Site</div>
        <a href="security.html" class="side-link ${activeKey === 'security' ? 'active' : ''}">
          <span class="side-link-left"><i data-lucide="key-round" style="width:16px;height:16px;"></i> 2FA & Audit Logs</span>
        </a>
        <a href="login.html" class="side-link">
          <span class="side-link-left"><i data-lucide="lock" style="width:16px;height:16px;"></i> OTP + 2FA Login</span>
        </a>
        <a href="../frontend/index.html" class="side-link">
          <span class="side-link-left"><i data-lucide="external-link" style="width:16px;height:16px;"></i> Open Live Frontend</span>
        </a>
      </div>

      <div style="padding-top:16px;border-top:1px solid var(--border-subtle);">
        <div style="display:flex;align-items:center;gap:10px;padding:8px;margin-bottom:10px;">
          <div style="width:36px;height:36px;border-radius:50%;background:#111;color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px;">MV</div>
          <div>
            <div style="font-size:13px;font-weight:800;">${state.adminSession.adminName}</div>
            <div style="font-size:11px;color:var(--ink-secondary);">Root • 2FA Active</div>
          </div>
        </div>
        <button onclick="adminLogout()" class="btn btn-danger btn-sm" style="width:100%;">
          <i data-lucide="log-out" style="width:14px;height:14px;"></i> Lock & Sign Out
        </button>
      </div>
    `;
  }

  if (topbarEl) {
    topbarEl.innerHTML = `
      <div>
        <h1 style="font-size:18px;font-weight:800;letter-spacing:-0.02em;">${pageTitle}</h1>
        <p style="font-size:12px;color:var(--ink-secondary);">${pageSubtitle}</p>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="badge badge-verified"><i data-lucide="shield-check" style="width:13px;height:13px;"></i> 2FA Verified</span>
        <a href="notifications.html" class="btn btn-secondary btn-sm">Alerts (${unreadCount})</a>
        <a href="news.html" class="btn btn-primary btn-sm">+ Publish News</a>
      </div>
    `;
  }
  if (window.lucide) lucide.createIcons();
}
