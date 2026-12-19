/* ==========================================================================
   ArchSaga Architects Directory — Multi-Page Controller
   Handles City Filter Directory (AreaSquareFeet-style), Profile Pages,
   Cities Hub, and Support Form Preview
   ========================================================================== */
(function () {
  'use strict';

  var STUDIOS = [
    {
      id: 'studio-horizon',
      name: 'Studio Horizon Architects',
      monogram: 'HORIZON',
      category: 'Architect',
      profileUrl: 'architect.html?id=studio-horizon',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Ambli-Bopal Road',
      principal: 'Ar. Vikramaditya Rao',
      credential: 'COA Verified · CA/2014/61890',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 160 / sq.ft',
      rateInr: 160,
      typologies: ['Villa', 'Residential', 'Commercial'],
      services: 'Courtyard Villas, Masterplanning & High-Rise Residences',
      builderCredit: 'Shivalik Group • Shivalik Avenue',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'hca-ahmedabad',
      name: 'HCA Architects & Planners',
      monogram: 'HCA STUDIO',
      category: 'Architect',
      profileUrl: 'architect.html?id=hca-ahmedabad',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Sindhu Bhavan Road',
      principal: 'Ar. Siddharth Desai',
      credential: 'COA Verified · CA/2011/52410',
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      typologies: ['Commercial', 'Villa', 'Masterplanning'],
      services: 'Commercial Towers, Institutional & Sustainable Homes',
      builderCredit: 'Goyal & Co • Riviera Aspiria',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'design-dopamine',
      name: 'Design Dopamine',
      monogram: 'DOPAMINE',
      category: 'Interior Designer',
      profileUrl: 'interior-designer.html?id=design-dopamine',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Bodakdev',
      principal: 'Mehul Vyas',
      credential: 'IIID Member · Portfolio Audited',
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      typologies: ['Interior', 'Villa', 'Apartment'],
      services: 'Turnkey Luxury Interiors, Penthouse Spatial Design',
      builderCredit: 'Adani Realty • Shantigram Villas',
      image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'monarch-stone-amd',
      name: 'Monarch Stone & Facade',
      monogram: 'MONARCH',
      category: 'Supplier',
      profileUrl: 'supplier.html?id=monarch-stone-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'SG Highway',
      principal: 'Rajesh Agarwal',
      credential: 'GST Verified · B2B Supply',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 185 / sq.ft eq.',
      rateInr: 185,
      typologies: ['Villa', 'Commercial', 'Facade'],
      services: 'Italian Marble, Architectural Facades & Cladding',
      builderCredit: 'Bulk B2B + Pan-Country Delivery',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'timber-teak-vad',
      name: 'Timber & Teak Collective',
      monogram: 'TIMBER & TEAK',
      category: 'Supplier',
      profileUrl: 'supplier.html?id=timber-teak-vad',
      country: 'India',
      state: 'Gujarat',
      city: 'Vadodara',
      locality: 'Alkapuri',
      principal: 'Neha Parekh',
      credential: 'GST Verified · Furniture Store',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 150 / sq.ft eq.',
      rateInr: 150,
      typologies: ['Furniture', 'Interior', 'Villa'],
      services: 'Furniture Store, Bespoke Teak Millwork & Joinery',
      builderCredit: 'Architect Spec Samples Available',
      image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'atelier-navrang-pune',
      name: 'Atelier Navrang',
      monogram: 'NAVRANG',
      category: 'Architect',
      profileUrl: 'architect.html?id=atelier-navrang-pune',
      country: 'India',
      state: 'Maharashtra',
      city: 'Pune',
      locality: 'Koregaon Park',
      principal: 'Ar. Kabir Kulkarni',
      credential: 'COA Verified · CA/2016/77412',
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      typologies: ['Villa', 'Hospitality', 'Renovation'],
      services: 'Hillside Bungalows, Adaptive Reuse & Boutiques',
      builderCredit: 'Godrej Properties • Rivercrest',
      image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'kalaa-interiors-blr',
      name: 'Kalaa Space & Interiors',
      monogram: 'KALAA SPACE',
      category: 'Interior Designer',
      profileUrl: 'interior-designer.html?id=kalaa-interiors-blr',
      country: 'India',
      state: 'Karnataka',
      city: 'Bengaluru',
      locality: 'Indiranagar',
      principal: 'Meera Nair',
      credential: 'IIID Verified · Spatial Studio',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 125 / sq.ft',
      rateInr: 125,
      typologies: ['Interior', 'Apartment', 'Commercial'],
      services: 'Biophilic Workspaces, Turnkey Apartments & Lighting',
      builderCredit: 'Lodha & Prestige Residences',
      image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'tapi-atelier-surat',
      name: 'Tapi Urban Atelier',
      monogram: 'TAPI URBAN',
      category: 'Architect',
      profileUrl: 'architect.html?id=tapi-atelier-surat',
      country: 'India',
      state: 'Gujarat',
      city: 'Surat',
      locality: 'Vesu',
      principal: 'Ar. Harshil Patel',
      credential: 'COA Verified · CA/2018/83910',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 140 / sq.ft',
      rateInr: 140,
      typologies: ['Villa', 'Commercial', 'Apartment'],
      services: 'Modern Row Houses, Commercial Showrooms & Interiors',
      builderCredit: 'Gala Infrastructure • Surat',
      image: 'https://images.unsplash.com/photo-1600573472591-ee6b68d14c68?auto=format&fit=crop&w=1000&q=80'
    },
    {
      id: 'saransh-studio-amd',
      name: 'Studio Saransh Architects',
      monogram: 'SARANSH',
      category: 'Architect',
      profileUrl: 'architect.html?id=saransh-studio-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Thaltej',
      principal: 'Ar. Manish Doshi',
      credential: 'COA Verified · CA/2008/41290',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 185 / sq.ft',
      rateInr: 185,
      typologies: ['Villa', 'Commercial', 'Residential'],
      services: 'Contextual Brick Residences, Courtyards & Workspaces',
      builderCredit: 'Goyal & Co • Orchid Harmony',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'oia-atelier-amd',
      name: 'OIA Architecture & Space',
      monogram: 'OIA STUDIO',
      category: 'Architect',
      profileUrl: 'architect.html?id=oia-atelier-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Bodakdev',
      principal: 'Ar. Pratiksha Shah',
      credential: 'COA Verified · CA/2017/80215',
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      typologies: ['Villa', 'Hospitality', 'Interior'],
      services: 'Boutique Hospitality, Exposed Concrete Homes & Interiors',
      builderCredit: 'Shivalik Group • Shivalik Shilp',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'arur-design-amd',
      name: 'Arur Spatial Consultants',
      monogram: 'ARUR',
      category: 'Interior Designer',
      profileUrl: 'interior-designer.html?id=arur-design-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Satellite',
      principal: 'Rohan Parikh',
      credential: 'IIID Verified · Portfolio Checked',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 135 / sq.ft',
      rateInr: 135,
      typologies: ['Interior', 'Apartment', 'Commercial'],
      services: 'Turnkey Apartments, Acoustic Offices & Millwork',
      builderCredit: 'Adani Realty • Belvedere',
      image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'vaastu-form-amd',
      name: 'Vaastu & Form Architects',
      monogram: 'VAASTU FORM',
      category: 'Architect',
      profileUrl: 'architect.html?id=vaastu-form-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Ambli-Bopal Road',
      principal: 'Ar. Nirav Mehta',
      credential: 'COA Verified · CA/2013/58911',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 150 / sq.ft',
      rateInr: 150,
      typologies: ['Villa', 'Residential'],
      services: 'Modern Bungalows, Landscape Courtyards & Masterplans',
      builderCredit: 'Private Villa Commissions',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'terracotta-craft-amd',
      name: 'Terracotta & Clay Studio',
      monogram: 'TERRACOTTA',
      category: 'Supplier',
      profileUrl: 'supplier.html?id=terracotta-craft-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'SG Highway',
      principal: 'Kunal Dave',
      credential: 'GST Verified · Facade Supplier',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 115 / sq.ft eq.',
      rateInr: 115,
      typologies: ['Facade', 'Villa', 'Commercial'],
      services: 'Architectural Cladding Bricks, Louvers & Jaali Screens',
      builderCredit: 'Architect Spec Samples Available',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'sabarmati-atelier-amd',
      name: 'Sabarmati Design Collective',
      monogram: 'SABARMATI',
      category: 'Architect',
      profileUrl: 'architect.html?id=sabarmati-atelier-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Sindhu Bhavan Road',
      principal: 'Ar. Devanshi Amin',
      credential: 'COA Verified · CA/2015/71302',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 175 / sq.ft',
      rateInr: 175,
      typologies: ['Commercial', 'Villa', 'Interior'],
      services: 'Corporate Flagships, Art Galleries & Urban Villas',
      builderCredit: 'Gala Infrastructure • Gala Swing',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'aura-lighting-amd',
      name: 'Aura Architectural Lighting',
      monogram: 'AURA LIGHT',
      category: 'Supplier',
      profileUrl: 'supplier.html?id=aura-lighting-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Bodakdev',
      principal: 'Harshvardhan Soni',
      credential: 'GST Verified · Lighting Store',
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      typologies: ['Interior', 'Commercial', 'Villa'],
      services: 'Linear Profiles, Facade Washers & DALI Automation',
      builderCredit: 'Pan-Gujarat Studio Partner',
      image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'kora-interiors-amd',
      name: 'Kora Living & Interiors',
      monogram: 'KORA LIVING',
      category: 'Interior Designer',
      profileUrl: 'interior-designer.html?id=kora-interiors-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Thaltej',
      principal: 'Ananya Jhaveri',
      credential: 'IIID Member · Portfolio Audited',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 145 / sq.ft',
      rateInr: 145,
      typologies: ['Interior', 'Villa', 'Apartment'],
      services: 'Minimalist Penthouses, Linen & Natural Stone Interiors',
      builderCredit: 'Goyal & Co • Skyview Residences',
      image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'kalp-planners-amd',
      name: 'Kalp Planners & Urbanists',
      monogram: 'KALP ARCH',
      category: 'Architect',
      profileUrl: 'architect.html?id=kalp-planners-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Satellite',
      principal: 'Ar. Yagnesh Bhatt',
      credential: 'COA Verified · CA/2012/55409',
      pricingMode: 'Ask for Price',
      rateLabel: 'Ask for Price',
      rateInr: 0,
      typologies: ['Masterplanning', 'Commercial', 'Residential'],
      services: 'Institutional Campuses, Mixed-Use Towers & Retail Hubs',
      builderCredit: 'Shivalik Group • Commercial Parks',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'timberline-amd',
      name: 'Timberline Surfaces & Doors',
      monogram: 'TIMBERLINE',
      category: 'Supplier',
      profileUrl: 'supplier.html?id=timberline-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'SG Highway',
      principal: 'Mitesh Thakkar',
      credential: 'GST Verified · Millwork Supplier',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 165 / sq.ft eq.',
      rateInr: 165,
      typologies: ['Furniture', 'Interior', 'Commercial'],
      services: 'Engineered Oak Floors, Flush Doors & Acoustic Veneers',
      builderCredit: 'Bulk B2B + Studio Sample Kits',
      image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80'
    },
    {
      id: 'nirmaan-atelier-amd',
      name: 'Nirmaan Brick & Concrete',
      monogram: 'NIRMAAN',
      category: 'Architect',
      profileUrl: 'architect.html?id=nirmaan-atelier-amd',
      country: 'India',
      state: 'Gujarat',
      city: 'Ahmedabad',
      locality: 'Ambli-Bopal Road',
      principal: 'Ar. Karan Jadeja',
      credential: 'COA Verified · CA/2019/91204',
      pricingMode: 'Open Rate',
      rateLabel: 'INR 155 / sq.ft',
      rateInr: 155,
      typologies: ['Villa', 'Residential', 'Interior'],
      services: 'Passive Solar Villas, Weekend Homes & Studio Offices',
      builderCredit: 'Private Villa Commissions',
      image: 'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=900&q=80'
    }
  ];

  var CITY_META = {
    Ahmedabad: {
      subtitle: 'Discover verified COA Architects, IIID Interior Designers, Furniture Stores & Material Suppliers across Bodakdev, Ambli, Sindhu Bhavan, Thaltej & SG Highway.',
      localities: ['All Localities', 'Ambli-Bopal Road', 'Sindhu Bhavan Road', 'Bodakdev', 'SG Highway', 'Thaltej', 'Satellite'],
      avgRate: 'INR 140 - 220 / sq.ft',
      buildersTracked: '18 Builders Linked'
    },
    Surat: {
      subtitle: 'Explore vetted residential villa architects, showroom interior studios, and material suppliers across Vesu, Piplod, Adajan & Dumas Road.',
      localities: ['All Localities', 'Vesu', 'Piplod', 'Adajan', 'City Light'],
      avgRate: 'INR 120 - 180 / sq.ft',
      buildersTracked: '6 Builders Linked'
    },
    Vadodara: {
      subtitle: 'Connect with heritage & modern architects, turnkey interior practices, and bespoke furniture stores in Alkapuri, Gotri & Akota.',
      localities: ['All Localities', 'Alkapuri', 'Gotri', 'Akota', 'Vasna-Bhayli'],
      avgRate: 'INR 110 - 170 / sq.ft',
      buildersTracked: '5 Builders Linked'
    },
    Pune: {
      subtitle: 'Find hillside villa architects, urban apartment interior designers, and stone/facade vendors in Koregaon Park, Baner & Kothrud.',
      localities: ['All Localities', 'Koregaon Park', 'Baner', 'Kothrud', 'Viman Nagar'],
      avgRate: 'INR 150 - 240 / sq.ft',
      buildersTracked: '9 Builders Linked'
    },
    Bengaluru: {
      subtitle: 'Browse sustainable biophilic architects, commercial workplace interior studios, and custom furniture partners across Indiranagar, Koramangala & Whitefield.',
      localities: ['All Localities', 'Indiranagar', 'Koramangala', 'Whitefield', 'Sadashivanagar'],
      avgRate: 'INR 135 - 230 / sq.ft',
      buildersTracked: '11 Builders Linked'
    },
    Hyderabad: {
      subtitle: 'Explore high-rise commercial architects, Jubilee Hills villa specialists, and architectural stone & facade suppliers across Hyderabad.',
      localities: ['All Localities', 'Jubilee Hills', 'Banjara Hills', 'Gachibowli', 'HITEC City'],
      avgRate: 'INR 130 - 210 / sq.ft',
      buildersTracked: '8 Builders Linked'
    },
    ALL: {
      subtitle: 'Search across all Indian and global hubs — filter by discipline, locality, built-up area, and Open Rate vs. Ask for Price.',
      localities: ['All Localities'],
      avgRate: 'INR 120 - 250 / sq.ft',
      buildersTracked: '20 Builders & 830+ Projects'
    }
  };

  var KNOWN_CITIES = [
    'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Pune', 'Mumbai',
    'Nashik', 'Ratlam', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata',
    'Jaipur', 'Udaipur', 'Jodhpur', 'Chandigarh',
    'Dubai', 'London', 'New York', 'Singapore', 'Tokyo'
  ];

  function capitalizeCity(raw) {
    if (!raw || raw.toLowerCase() === 'all') return 'ALL';
    var clean = raw.trim().toLowerCase();
    for (var i = 0; i < KNOWN_CITIES.length; i++) {
      if (KNOWN_CITIES[i].toLowerCase() === clean) return KNOWN_CITIES[i];
    }
    return 'Ahmedabad';
  }

  function initDirectoryPage() {
    var form = document.getElementById('cityDirectoryFilterForm');
    var grid = document.getElementById('cityDirectoryGrid');
    if (!form || !grid) return;

    var params = new URLSearchParams(window.location.search);
    var initialCity = params.get('city') ? capitalizeCity(params.get('city')) : 'Ahmedabad';
    var initialCategory = params.get('category');
    var citySelect = document.getElementById('dirCity');
    var localitySelect = document.getElementById('dirLocality');
    var searchInput = document.getElementById('dirSearch');
    var sortSelect = document.getElementById('dirSort');
    var resetBtn = document.getElementById('dirResetBtn');
    var paginationEl = document.getElementById('dirPagination');
    var PAGE_SIZE = 12;
    var currentPage = 1;
    var titleEl = document.getElementById('dirCityTitle');
    var leadEl = document.getElementById('dirCityLead');
    var countEl = document.getElementById('dirMatchCount');
    var statStudios = document.getElementById('statCityStudios');
    var statOpenRate = document.getElementById('statCityOpenRate');
    var statAvgFee = document.getElementById('statCityAvgFee');
    var statBuilders = document.getElementById('statCityBuilders');
    var cityPills = document.querySelectorAll('.city-jump-pill');

    if (citySelect) {
      var hasCityOpt = Array.prototype.some.call(citySelect.options, function (opt) {
        return opt.value === initialCity;
      });
      if (!hasCityOpt && initialCity !== 'ALL') {
        var dynOpt = document.createElement('option');
        dynOpt.value = initialCity;
        dynOpt.textContent = initialCity;
        citySelect.appendChild(dynOpt);
      }
      citySelect.value = initialCity;
    }
    if (initialCategory) {
      var catRadio = form.querySelector('input[name="category"][value="' + initialCategory + '"]');
      if (catRadio) {
        catRadio.checked = true;
        if (!params.get('city') && citySelect) citySelect.value = 'ALL';
      }
    }

    function updateLocalities(city) {
      if (!localitySelect) return;
      var meta = CITY_META[city] || CITY_META.ALL;
      localitySelect.innerHTML = '';
      meta.localities.forEach(function (loc) {
        var opt = document.createElement('option');
        opt.value = loc === 'All Localities' ? 'ALL' : loc;
        opt.textContent = loc;
        localitySelect.appendChild(opt);
      });
    }

    function updateCityHeader(city, matchedList) {
      var meta = CITY_META[city] || CITY_META.ALL;
      if (titleEl) {
        titleEl.textContent =
          city === 'ALL'
            ? 'Verified Architects, Interior Designers & Suppliers Directory'
            : 'Architects, Interior Designers & Suppliers in ' + city;
      }
      if (leadEl) leadEl.textContent = meta.subtitle;
      if (statStudios) statStudios.textContent = String(matchedList.length);
      if (statOpenRate) {
        var openCount = matchedList.filter(function (s) { return s.pricingMode === 'Open Rate'; }).length;
        statOpenRate.textContent = String(openCount);
      }
      if (statAvgFee) statAvgFee.textContent = meta.avgRate;
      if (statBuilders) statBuilders.textContent = meta.buildersTracked;

      cityPills.forEach(function (pill) {
        pill.classList.toggle('is-active', pill.getAttribute('data-city') === city);
      });
    }

    function render() {
      var data = new FormData(form);
      var city = data.get('city') || 'Ahmedabad';
      var category = data.get('category') || 'ALL';
      var pricing = data.get('pricing') || 'ALL';
      var locality = data.get('locality') || 'ALL';
      var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var sortBy = sortSelect ? sortSelect.value : 'featured';

      var filtered = STUDIOS.filter(function (s) {
        if (city !== 'ALL' && s.city !== city) return false;
        if (category !== 'ALL' && s.category !== category) return false;
        if (pricing !== 'ALL' && s.pricingMode !== pricing) return false;
        if (locality !== 'ALL' && s.locality !== locality) return false;
        if (query) {
          var hay = (s.name + ' ' + s.locality + ' ' + s.services + ' ' + s.credential + ' ' + s.builderCredit).toLowerCase();
          if (hay.indexOf(query) === -1) return false;
        }
        return true;
      });

      if (sortBy === 'open-first') {
        filtered.sort(function (a, b) {
          return (a.pricingMode === 'Open Rate' ? 0 : 1) - (b.pricingMode === 'Open Rate' ? 0 : 1);
        });
      } else if (sortBy === 'rate-asc') {
        filtered.sort(function (a, b) {
          return (a.rateInr || 99999) - (b.rateInr || 99999);
        });
      }

      updateCityHeader(city, filtered);

      var totalItems = filtered.length;
      var totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;
      var startIdx = (currentPage - 1) * PAGE_SIZE;
      var endIdx = Math.min(totalItems, startIdx + PAGE_SIZE);
      var paged = filtered.slice(startIdx, endIdx);

      if (countEl) {
        countEl.textContent =
          totalItems === 0
            ? ('0 practices' + (city === 'ALL' ? ' Worldwide' : ' in ' + city))
            : ('Showing ' + (startIdx + 1) + '–' + endIdx + ' of ' + totalItems + ' practices' + (city === 'ALL' ? ' Worldwide' : ' in ' + city));
      }

      grid.innerHTML = '';
      if (totalItems === 0) {
        if (paginationEl) {
          paginationEl.hidden = true;
          paginationEl.innerHTML = '';
        }
        var empty = document.createElement('div');
        empty.className = 'directory-empty';
        empty.style.gridColumn = '1 / -1';
        empty.innerHTML =
          '<h3>No practices match the selected filters</h3>' +
          '<p class="muted" style="margin-top:8px;">Try changing Locality to All Localities, Pricing to All, or selecting All Sample Cities to inspect more records.</p>';
        grid.appendChild(empty);
        return;
      }

      paged.forEach(function (s) {
        var card = document.createElement('article');
        card.className = 'studio-listing-card';
        card.innerHTML =
          '<div class="studio-listing-head">' +
          '  <div class="studio-logo-rect">' + s.monogram + '</div>' +
          '  <span class="studio-badge-verified">' + s.credential.split('·')[0].trim() + '</span>' +
          '</div>' +
          '<div>' +
          '  <span class="studio-badge-category">' + s.category + '</span>' +
          '  <h3 style="font-size:21px;font-weight:500;letter-spacing:-0.02em;margin-top:10px;">' + s.name + '</h3>' +
          '  <p class="muted" style="font-size:14px;margin-top:4px;">' + s.locality + ', ' + s.city + ' &bull; Principal: ' + s.principal + '</p>' +
          '</div>' +
          '<div class="studio-listing-specs">' +
          '  <div><span>Pricing Model</span><strong>' + s.rateLabel + '</strong></div>' +
          '  <div><span>Context / Credit</span><strong>' + s.builderCredit + '</strong></div>' +
          '</div>' +
          '<p class="studio-listing-desc">' + s.services + '</p>' +
          '<div class="studio-listing-footer">' +
          '  <a href="' + s.profileUrl + '" class="split-button dark-btn" style="min-height:44px;width:100%;justify-content:space-between;">' +
          '    <span>View Studio Profile</span>' +
          '    <span class="arrow-box" style="width:36px;height:36px;" aria-hidden="true">' +
          '      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '    </span>' +
          '  </a>' +
          '</div>';
        grid.appendChild(card);
      });

      if (paginationEl) {
        if (totalPages <= 1) {
          paginationEl.hidden = true;
          paginationEl.innerHTML = '';
        } else {
          paginationEl.hidden = false;
          var pageButtonsHtml = '';
          for (var p = 1; p <= totalPages; p++) {
            pageButtonsHtml +=
              '<button type="button" class="dir-page-btn' + (p === currentPage ? ' is-active' : '') + '" data-dir-page="' + p + '"' +
              (p === currentPage ? ' aria-current="page"' : '') + '>' + p + '</button>';
          }
          paginationEl.innerHTML =
            '<span class="dir-page-meta">Page ' + currentPage + ' of ' + totalPages + ' &bull; ' + totalItems + ' verified studios</span>' +
            '<div class="dir-page-controls">' +
            '  <button type="button" class="dir-page-btn" data-dir-page="' + (currentPage - 1) + '"' + (currentPage <= 1 ? ' disabled' : '') + '>&larr; Prev</button>' +
            pageButtonsHtml +
            '  <button type="button" class="dir-page-btn" data-dir-page="' + (currentPage + 1) + '"' + (currentPage >= totalPages ? ' disabled' : '') + '>Next &rarr;</button>' +
            '</div>';

          paginationEl.querySelectorAll('[data-dir-page]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var nextPage = Number(btn.getAttribute('data-dir-page'));
              if (!nextPage || nextPage === currentPage || nextPage < 1 || nextPage > totalPages) return;
              currentPage = nextPage;
              render();
              if (countEl) {
                countEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            });
          });
        }
      }
    }

    cityPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        var nextCity = pill.getAttribute('data-city');
        if (citySelect) citySelect.value = nextCity;
        currentPage = 1;
        updateLocalities(nextCity);
        render();
      });
    });

    if (citySelect) {
      citySelect.addEventListener('change', function () {
        currentPage = 1;
        updateLocalities(citySelect.value);
        render();
      });
    }

    form.addEventListener('change', function () {
      currentPage = 1;
      render();
    });
    if (searchInput) searchInput.addEventListener('input', function () {
      currentPage = 1;
      render();
    });
    if (sortSelect) sortSelect.addEventListener('change', function () {
      currentPage = 1;
      render();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      currentPage = 1;
      render();
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        if (citySelect) citySelect.value = 'Ahmedabad';
        if (sortSelect) sortSelect.value = 'featured';
        currentPage = 1;
        updateLocalities('Ahmedabad');
        render();
      });
    }

    updateLocalities(citySelect ? citySelect.value : initialCity);

    // Replace sample list with live D1 Approved providers on Workers
    fetch('/api/public/providers')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !Array.isArray(data.providers)) {
          render();
          return;
        }
        STUDIOS = data.providers.map(function (p) {
          var rolePage = p.category === 'Supplier' ? 'supplier.html' : (p.category === 'Interior Designer' ? 'interior-designer.html' : 'architect.html');
          var numMatch = String(p.rateLabel || '').match(/(\d+(?:\.\d+)?)/);
          return {
            id: String(p.id),
            name: p.name || '',
            monogram: p.monogram || 'AS',
            category: p.category || 'Architect',
            profileUrl: p.profileUrl || (rolePage + '?id=' + encodeURIComponent(p.id)),
            locality: p.state || p.city || '',
            city: p.city || '',
            principal: p.ownerName || '',
            credential: p.credential || 'Authorised License',
            pricingMode: p.pricingMode || 'Ask for Price',
            rateLabel: p.rateLabel || 'Ask for Price',
            rateInr: p.pricingMode === 'Open Rate' && numMatch ? Number(numMatch[1]) : 0,
            typologies: [p.category || 'Architect'],
            services: p.brief || p.services || 'Verified ArchSaga Practice',
            builderCredit: p.website || '',
            image: p.logoUrl || p.bannerUrl || 'assets/images/archsaga.svg'
          };
        });
        if (citySelect) {
          var seenCities = Object.create(null);
          STUDIOS.forEach(function (s) { if (s.city) seenCities[s.city] = true; });
          var curCityVal = citySelect.value;
          citySelect.innerHTML = '<option value="ALL">All Cities</option>';
          Object.keys(seenCities).sort().forEach(function (cName) {
            var opt = document.createElement('option');
            opt.value = cName;
            opt.textContent = cName;
            citySelect.appendChild(opt);
          });
          citySelect.value = (curCityVal && seenCities[curCityVal]) ? curCityVal : 'ALL';
        }
        updateLocalities(citySelect ? citySelect.value : 'ALL');
        render();
      })
      .catch(function () {
        STUDIOS = [];
        render();
      });
  }

  function initProfileSwitcher() {
    var switcher = document.getElementById('profileStudioSwitcher');
    var form = document.getElementById('profileInquiryForm');
    var status = document.getElementById('profileInquiryStatus');

    if (switcher) {
      switcher.addEventListener('change', function () {
        if (switcher.value) window.location.search = '?id=' + encodeURIComponent(switcher.value);
      });
    }

    // Open-Rate live fee estimator on Architect / Interior profile
    var rateInput = document.getElementById('calcRateInput');
    var areaInput = document.getElementById('calcAreaInput');
    var feeSummaryLabelEl = document.getElementById('calcFeeSummaryLabel');
    var feeTotalEl = document.getElementById('calcFeeTotal');
    var defaultRate = areaInput ? Number(areaInput.getAttribute('data-rate') || '0') : 0;
    if (areaInput && feeTotalEl) {
      var updateEstimate = function () {
        var sq = Math.max(0, Number(areaInput.value) || 0);
        var rate = rateInput ? Math.max(0, Number(rateInput.value) || 0) : defaultRate;
        if (feeSummaryLabelEl) {
          feeSummaryLabelEl.textContent = 'Estimated Fee @ INR ' + rate.toLocaleString('en-IN') + ' / sq.ft';
        }
        feeTotalEl.textContent = 'INR ' + (sq * rate).toLocaleString('en-IN');
      };
      if (rateInput) rateInput.addEventListener('input', updateEstimate);
      areaInput.addEventListener('input', updateEstimate);
      updateEstimate();
    }

    if (form && status) {
      var briefFieldsWrap = document.getElementById('profBriefFieldsWrap');
      var otpWrap = document.getElementById('profOtpWrap');
      var otpEmailLabel = document.getElementById('profOtpEmailLabel');
      var otpInput = document.getElementById('profOtpInput');
      var otpTimerText = document.getElementById('profOtpTimerText');
      var otpResendBtn = document.getElementById('profOtpResendBtn');
      var otpBackBtn = document.getElementById('profOtpBackBtn');
      var otpVerifyBtn = document.getElementById('profOtpVerifyBtn');
      var termsCheck = document.getElementById('profTermsCheck');

      var setInquiryStatus = function (msg, tone) {
        status.hidden = false;
        status.className = 'form-preview-result' + (tone ? ' is-' + tone : '');
        status.textContent = msg;
      };

      if (otpWrap && briefFieldsWrap) {
        var generatedOtp = '';
        var otpTimerId = null;
        var pendingBriefData = null;

        var startOtpTimer = function () {
          var remaining = 30;
          if (otpTimerId) clearInterval(otpTimerId);
          if (otpResendBtn) otpResendBtn.disabled = true;
          if (otpTimerText) otpTimerText.textContent = 'Resend available in ' + remaining + 's';
          otpTimerId = setInterval(function () {
            remaining -= 1;
            if (remaining <= 0) {
              clearInterval(otpTimerId);
              otpTimerId = null;
              if (otpResendBtn) otpResendBtn.disabled = false;
              if (otpTimerText) otpTimerText.textContent = 'Did not receive the code?';
            } else if (otpTimerText) {
              otpTimerText.textContent = 'Resend available in ' + remaining + 's';
            }
          }, 1000);
        };

        var issueBriefOtp = function (email) {
          generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
          if (otpEmailLabel) otpEmailLabel.textContent = email;
          briefFieldsWrap.hidden = true;
          otpWrap.hidden = false;
          if (otpInput) {
            otpInput.value = '';
            otpInput.focus();
          }
          startOtpTimer();
          setInquiryStatus('UI Preview: 6-digit OTP queued for ' + email + ' (Test OTP: ' + generatedOtp + ').', 'success');
        };

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          if (!form.reportValidity()) return;
          if (termsCheck && !termsCheck.checked) {
            setInquiryStatus('Please accept ArchSaga Terms & Policy before verifying your email.', 'error');
            termsCheck.focus();
            return;
          }
          var data = new FormData(form);
          pendingBriefData = {
            studioName: data.get('studioName') || 'this studio',
            name: (data.get('name') || 'Client').trim(),
            email: (data.get('email') || '').trim(),
            typology: data.get('typology') || ''
          };
          issueBriefOtp(pendingBriefData.email);
        });

        if (otpResendBtn) {
          otpResendBtn.addEventListener('click', function () {
            if (!pendingBriefData) return;
            generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
            startOtpTimer();
            setInquiryStatus('UI Preview: Fresh 6-digit OTP sent to ' + pendingBriefData.email + ' (Test OTP: ' + generatedOtp + ').', 'success');
          });
        }

        if (otpBackBtn) {
          otpBackBtn.addEventListener('click', function () {
            if (otpTimerId) clearInterval(otpTimerId);
            otpWrap.hidden = true;
            briefFieldsWrap.hidden = false;
            status.hidden = true;
          });
        }

        if (otpVerifyBtn) {
          otpVerifyBtn.addEventListener('click', function () {
            var code = otpInput ? otpInput.value.replace(/\D/g, '') : '';
            if (code.length !== 6) {
              setInquiryStatus('Please enter the 6-digit OTP sent to your email.', 'error');
              if (otpInput) otpInput.focus();
              return;
            }
            if (code !== generatedOtp) {
              setInquiryStatus('Incorrect OTP code. Please verify the 6-digit code shown above.', 'error');
              if (otpInput) otpInput.focus();
              return;
            }
            var sentInfo = pendingBriefData || { studioName: 'this studio', name: 'Client', email: '', typology: '' };
            var activeIdAttr = (document.querySelector('.profile-hero-actions') || {}).getAttribute ? document.querySelector('.profile-hero-actions').getAttribute('data-studio-id') : '';
            var rawNotes = (form.querySelector('textarea[name="notes"]') || {}).value || ('Direct inquiry for ' + sentInfo.studioName);
            var rawArea = (form.querySelector('input[name="area"]') || {}).value || '';
            var rawCity = (form.querySelector('input[name="city"]') || {}).value || 'Ahmedabad';

            fetch('/api/public/submit-brief', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                flowType: 'Direct',
                providerId: /^\d+$/.test(String(activeIdAttr)) ? Number(activeIdAttr) : 0,
                studioName: sentInfo.studioName,
                name: sentInfo.name,
                email: sentInfo.email,
                city: rawCity,
                typology: sentInfo.typology || 'Architectural Design',
                area: rawArea,
                notes: rawNotes,
                otpVerified: true,
                dpdpConsent: true
              })
            })
              .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || 'Delivery failed'); return d; }); })
              .then(function (d) {
                if (otpTimerId) clearInterval(otpTimerId);
                otpWrap.hidden = true;
                briefFieldsWrap.hidden = false;
                setInquiryStatus(
                  'Verified & Delivered (' + (d.leadCode || 'Sent') + '): Direct brief from ' +
                  sentInfo.name + ' (' + sentInfo.email + ') sent directly to ' + sentInfo.studioName + '. Zero spam routing.',
                  'success'
                );
                form.reset();
                pendingBriefData = null;
              })
              .catch(function (err) {
                setInquiryStatus(err.message || 'Unable to deliver direct brief right now.', 'error');
              });
          });
        }
      } else {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          if (!form.reportValidity()) return;
          var data = new FormData(form);
          setInquiryStatus(
            'Local Preview Confirmed: Direct inquiry prepared for ' +
            (data.get('studioName') || 'this studio') +
            ' from ' +
            (data.get('name') || 'Client') +
            ' (' +
            (data.get('email') || '') +
            '). Zero spam routing.'
          );
        });
      }
    }
  }

  function initSupportForm() {
    var form = document.getElementById('supportTicketForm');
    var status = document.getElementById('supportTicketStatus');
    if (!form || !status) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      status.hidden = false;
      status.className = 'form-preview-result';
      status.textContent = 'Submitting support request...';

      fetch('/api/public/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          topic: String(data.get('topic') || 'General'),
          email: String(data.get('email') || '').trim(),
          priority: String(data.get('priority') || 'Normal'),
          subject: String(data.get('subject') || '').trim(),
          description: String(data.get('description') || '').trim()
        })
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          if (!res.ok) {
            status.className = 'form-preview-result is-error';
            status.textContent = (res.data && res.data.error) || 'Could not submit support request.';
            return;
          }
          status.className = 'form-preview-result is-success';
          status.textContent = 'Support Ticket ' + (res.data.ticketCode || '') + ' submitted to ArchSaga Superadmin Support Desk. We will respond via email.';
          form.reset();
        })
        .catch(function () {
          status.className = 'form-preview-result is-error';
          status.textContent = 'Network error while submitting support request.';
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  function initCitiesHubPage() {
    var form = document.getElementById('cityHubFilterForm');
    var grid = document.getElementById('cityHubGrid');
    if (!form || !grid) return;

    var searchInput = document.getElementById('cityHubSearch');
    var countrySelect = document.getElementById('cityHubCountry');
    var countEl = document.getElementById('cityHubCount');
    var emptyEl = document.getElementById('cityHubEmpty');
    var resetBtn = document.getElementById('cityHubResetBtn');
    var emptyResetBtn = document.getElementById('cityHubEmptyReset');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-city-card]'));

    function filterHubs() {
      var data = new FormData(form);
      var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var country = countrySelect ? countrySelect.value : 'ALL';
      var region = data.get('region') || 'ALL';
      var visibleCount = 0;

      cards.forEach(function (card) {
        var cCountry = card.getAttribute('data-country') || '';
        var cRegion = card.getAttribute('data-region') || '';
        var cSearch = (card.getAttribute('data-search') || '') + ' ' + card.textContent.toLowerCase();
        var show = true;
        if (country !== 'ALL' && cCountry !== country) show = false;
        if (region !== 'ALL' && cRegion !== region) show = false;
        if (query && cSearch.indexOf(query) === -1) show = false;
        card.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (countEl) {
        countEl.textContent = 'Showing ' + visibleCount + (visibleCount === 1 ? ' City Hub' : ' City & Global Hubs');
      }
      if (emptyEl) emptyEl.hidden = visibleCount > 0;
    }

    function resetHubs() {
      form.reset();
      filterHubs();
    }

    form.addEventListener('change', filterHubs);
    if (searchInput) searchInput.addEventListener('input', filterHubs);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      filterHubs();
    });
    if (resetBtn) resetBtn.addEventListener('click', resetHubs);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetHubs);

    filterHubs();
  }

  function initProfileSocialAndReviews() {
    var actionsWrap = document.querySelector('.profile-hero-actions');
    var reviewsList = document.getElementById('profileReviewsList');
    if (!actionsWrap && !reviewsList) return;

    var params = new URLSearchParams(window.location.search);
    var defaultId = actionsWrap ? (actionsWrap.getAttribute('data-studio-id') || 'studio-horizon') : 'studio-horizon';
    var studioId = params.get('id') || defaultId;

    function readJsonStore(key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    }

    function writeJsonStore(key, val) {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch (e) {}
    }

    function esc(str) {
      return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function getProfileTargetParams() {
      var idParam = params.get('id') || '';
      var slugParam = params.get('slug') || '';
      if (!slugParam) {
        var pathParts = window.location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
        if (pathParts.length >= 3) {
          slugParam = pathParts[pathParts.length - 1];
        }
      }
      var titleEl = document.getElementById('profileStudioName') || document.querySelector('.profile-hero h1');
      var studioName = titleEl ? titleEl.textContent.trim() : '';
      return {
        providerId: /^\d+$/.test(idParam) ? idParam : '',
        slug: slugParam || (!/^\d+$/.test(idParam) ? idParam : ''),
        studioName: studioName
      };
    }

    function getVisitorToken() {
      try {
        var tok = localStorage.getItem('archsaga_visitor_token');
        if (!tok) {
          tok = 'vis-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
          localStorage.setItem('archsaga_visitor_token', tok);
        }
        return tok;
      } catch (e) {
        return 'vis-anon';
      }
    }

    /* Record live profile view (1 per IP per hour on server) */
    (function recordProfileView() {
      var target = getProfileTargetParams();
      if (!target.providerId && !target.slug && !target.studioName) return;
      fetch('/api/public/profile-view', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(target)
      }).catch(function () {});
    })();

    /* 1. Shortlist Toggle */
    var shortlistBtn = document.getElementById('profileShortlistBtn');
    if (shortlistBtn) {
      var syncShortlist = function () {
        var saved = readJsonStore('archsaga_shortlist_ids', []);
        var isSaved = saved.indexOf(studioId) !== -1;
        shortlistBtn.classList.toggle('is-active', isSaved);
        shortlistBtn.setAttribute('aria-pressed', String(isSaved));
        var labelSpan = shortlistBtn.querySelector('span');
        if (labelSpan) labelSpan.textContent = isSaved ? 'Shortlisted' : 'Shortlist';
      };
      shortlistBtn.addEventListener('click', function () {
        var saved = readJsonStore('archsaga_shortlist_ids', []);
        var idx = saved.indexOf(studioId);
        if (idx === -1) saved.push(studioId);
        else saved.splice(idx, 1);
        writeJsonStore('archsaga_shortlist_ids', saved);
        syncShortlist();
      });
      syncShortlist();
    }

    /* 2. Follow Toggle & Follower Count */
    var followBtn = document.getElementById('profileFollowBtn');
    var followCountEl = document.getElementById('profileFollowCount');
    if (followBtn && followCountEl) {
      var liveFollowersCount = 0;
      var liveIsFollowing = false;
      var syncFollow = function () {
        followBtn.classList.toggle('is-active', liveIsFollowing);
        followBtn.setAttribute('aria-pressed', String(liveIsFollowing));
        var lbl = followBtn.querySelector('.follow-label');
        if (lbl) lbl.textContent = liveIsFollowing ? 'Following' : 'Follow';
        followCountEl.textContent = String(liveFollowersCount);
      };

      (function loadFollowState() {
        var target = getProfileTargetParams();
        var qs = new URLSearchParams();
        if (target.providerId) qs.set('providerId', target.providerId);
        if (target.slug) qs.set('slug', target.slug);
        if (target.studioName) qs.set('studioName', target.studioName);
        qs.set('visitorToken', getVisitorToken());
        fetch('/api/public/follow?' + qs.toString(), { credentials: 'same-origin' })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            if (!data) return;
            liveFollowersCount = Number(data.followersCount || 0);
            liveIsFollowing = Boolean(data.isFollowing);
            syncFollow();
          })
          .catch(function () {});
      })();

      followBtn.addEventListener('click', function () {
        var target = getProfileTargetParams();
        followBtn.disabled = true;
        fetch('/api/public/follow', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            providerId: target.providerId,
            slug: target.slug,
            studioName: target.studioName,
            visitorToken: getVisitorToken(),
            action: 'toggle'
          })
        })
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (data) {
            if (!data) return;
            liveFollowersCount = Number(data.followersCount || 0);
            liveIsFollowing = Boolean(data.isFollowing);
            var followed = readJsonStore('archsaga_follow_ids', []);
            var idx = followed.indexOf(studioId);
            if (liveIsFollowing && idx === -1) followed.push(studioId);
            else if (!liveIsFollowing && idx !== -1) followed.splice(idx, 1);
            writeJsonStore('archsaga_follow_ids', followed);
            syncFollow();
          })
          .catch(function () {})
          .finally(function () {
            followBtn.disabled = false;
          });
      });
      syncFollow();
    }

    /* 3 & 4. Client Rating + Client Reviews (Gmail Verified + Superadmin Approval Queue) */
    var reviewCountEl = document.getElementById('profileReviewCount');
    var ratingValueEl = document.getElementById('profileRatingValue');
    var heroRatingBadge = document.getElementById('heroRatingBadge');
    var pendingReviewsList = document.getElementById('profilePendingReviewsList');
    var reviewForm = document.getElementById('profileAddReviewForm');
    var reviewStatusEl = document.getElementById('profileReviewStatus');
    var gmailInput = document.getElementById('revGmailInput');
    var gmailVerifyBtn = document.getElementById('revGmailVerifyBtn');
    var gmailRow = document.getElementById('revGmailRow');
    var gmailConfirmedRow = document.getElementById('revGmailConfirmedRow');
    var gmailLabelEl = document.getElementById('revGmailLabel');
    var gmailVerifiedPill = document.getElementById('revGmailVerifiedPill');
    var gmailChangeBtn = document.getElementById('revGmailChangeBtn');

    function isValidGmailAddress(email) {
      return /^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(String(email || '').trim());
    }

    function setReviewStatus(msg, tone) {
      if (!reviewStatusEl) return;
      reviewStatusEl.hidden = false;
      reviewStatusEl.className = 'form-preview-result' + (tone ? ' is-' + tone : '');
      reviewStatusEl.textContent = msg;
    }

    function getVerifiedGmail() {
      try {
        var savedGmail = localStorage.getItem('archsaga_verified_reviewer_gmail') || '';
        return isValidGmailAddress(savedGmail) ? savedGmail : '';
      } catch (e) {
        return '';
      }
    }

    function setVerifiedGmail(email) {
      try {
        if (email) localStorage.setItem('archsaga_verified_reviewer_gmail', email);
        else localStorage.removeItem('archsaga_verified_reviewer_gmail');
      } catch (e) {}
    }

    function syncGmailGateUI() {
      var verified = getVerifiedGmail();
      if (gmailVerifiedPill) gmailVerifiedPill.hidden = !verified;
      if (gmailRow) gmailRow.hidden = Boolean(verified);
      if (gmailConfirmedRow) gmailConfirmedRow.hidden = !verified;
      if (gmailLabelEl) gmailLabelEl.textContent = verified;
    }

    if (gmailVerifyBtn) {
      gmailVerifyBtn.addEventListener('click', function () {
        var typed = gmailInput ? gmailInput.value.trim() : '';
        if (!isValidGmailAddress(typed)) {
          setReviewStatus('Only Gmail-verified accounts (@gmail.com) are permitted to write client reviews.', 'error');
          if (gmailInput) gmailInput.focus();
          return;
        }
        setVerifiedGmail(typed);
        syncGmailGateUI();
        setReviewStatus('Gmail verified (' + typed + '). You may now submit your review for Superadmin approval.', 'success');
        loadLiveReviews();
      });
    }

    if (gmailChangeBtn) {
      gmailChangeBtn.addEventListener('click', function () {
        setVerifiedGmail('');
        syncGmailGateUI();
        if (reviewStatusEl) reviewStatusEl.hidden = true;
        if (gmailInput) gmailInput.focus();
        loadLiveReviews();
      });
    }

    var liveApprovedReviews = [];
    var livePendingReviews = [];

    function getReviewTargetParams() {
      var idParam = params.get('id') || '';
      var slugParam = params.get('slug') || '';
      if (!slugParam) {
        var pathParts = window.location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
        if (pathParts.length >= 3) {
          slugParam = pathParts[pathParts.length - 1];
        }
      }
      var titleEl = document.getElementById('profileStudioName') || document.querySelector('.profile-hero h1');
      var studioName = titleEl ? titleEl.textContent.trim() : '';
      return {
        providerId: /^\d+$/.test(idParam) ? idParam : '',
        slug: slugParam || (!/^\d+$/.test(idParam) ? idParam : ''),
        studioName: studioName
      };
    }

    function loadLiveReviews() {
      var target = getReviewTargetParams();
      var qs = new URLSearchParams();
      if (target.providerId) qs.set('providerId', target.providerId);
      if (target.slug) qs.set('slug', target.slug);
      if (target.studioName) qs.set('studioName', target.studioName);
      var verified = getVerifiedGmail();
      if (verified) qs.set('reviewerEmail', verified);

      fetch('/api/public/reviews?' + qs.toString(), { credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (!data) return;
          liveApprovedReviews = Array.isArray(data.reviews) ? data.reviews : [];
          livePendingReviews = Array.isArray(data.pendingReviews) ? data.pendingReviews : [];
          renderReviewsAndRating();
        })
        .catch(function () {});
    }

    function renderReviewsAndRating() {
      var list = liveApprovedReviews;
      var total = list.length;
      var sum = list.reduce(function (acc, item) { return acc + Number(item.rating || 5); }, 0);
      var avg = total > 0 ? (sum / total).toFixed(1) : '0.0';

      if (reviewCountEl) reviewCountEl.textContent = String(total);
      if (ratingValueEl) ratingValueEl.innerHTML = total > 0 ? ('&#9733; ' + esc(avg) + ' / 5.0') : 'No Ratings Yet';
      if (heroRatingBadge) {
        heroRatingBadge.innerHTML = total > 0
          ? ('<strong>&#9733; ' + esc(avg) + '</strong><span>/ 5.0 (' + total + (total === 1 ? ' Review' : ' Reviews') + ')</span>')
          : '<strong>No Reviews</strong><span>Yet</span>';
      }

      if (reviewsList) {
        if (!total) {
          reviewsList.innerHTML = '<p class="muted" style="font-size:14px;">No approved reviews yet. Be the first Gmail-verified client to submit feedback.</p>';
        } else {
          reviewsList.innerHTML = list.map(function (r) {
            var stars = '';
            for (var i = 0; i < 5; i++) {
              stars += i < Number(r.rating || 5) ? '&#9733;' : '&#9734;';
            }
            return (
              '<article class="profile-review-card">' +
              '  <div class="profile-review-top">' +
              '    <div class="profile-review-author">' + esc(r.author) + '<span class="profile-review-meta">&bull; ' + esc(r.project) + (r.date ? ' &bull; ' + esc(r.date) : '') + '</span></div>' +
              '    <div class="profile-review-stars">' + stars + ' (' + esc(Number(r.rating || 5).toFixed(1)) + ')</div>' +
              '  </div>' +
              '  <p class="profile-review-body">' + esc(r.text) + '</p>' +
              '</article>'
            );
          }).join('');
        }
      }

      if (pendingReviewsList) {
        pendingReviewsList.innerHTML = livePendingReviews.map(function (p) {
          return (
            '<div class="profile-review-pending-card">' +
            '  <div class="profile-review-top">' +
            '    <div class="profile-review-author">' + esc(p.author) + '<span class="profile-review-meta">&bull; ' + esc(p.gmail) + ' &bull; ' + esc(p.project) + '</span></div>' +
            '    <span class="profile-review-pending-badge">Pending Superadmin Approval</span>' +
            '  </div>' +
            '  <p class="profile-review-body">' + esc(p.text) + '</p>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (reviewForm) {
      reviewForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var verifiedGmail = getVerifiedGmail();
        if (!verifiedGmail) {
          setReviewStatus('Please verify your Gmail (@gmail.com) account first. Only Gmail-verified users can submit reviews.', 'error');
          if (gmailInput) gmailInput.focus();
          return;
        }
        if (!reviewForm.reportValidity()) return;
        var author = (document.getElementById('revAuthor').value || '').trim();
        var project = (document.getElementById('revProject').value || '').trim();
        var rating = Number(document.getElementById('revRating').value || 5);
        var text = (document.getElementById('revText').value || '').trim();
        if (!author || !project || !text) return;

        var target = getReviewTargetParams();
        var submitBtn = reviewForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        fetch('/api/public/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            providerId: target.providerId,
            slug: target.slug,
            studioName: target.studioName,
            author: author,
            gmail: verifiedGmail,
            project: project,
            rating: rating,
            text: text
          })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              setReviewStatus((res.data && res.data.error) || 'Could not submit review. Please try again.', 'error');
              return;
            }
            if (res.data && res.data.review) {
              livePendingReviews.unshift(res.data.review);
            }
            renderReviewsAndRating();
            reviewForm.reset();
            syncGmailGateUI();
            setReviewStatus(
              'Submitted for Moderation: Your review from ' + author + ' (' + verifiedGmail + ') is queued for ArchSaga Superadmin approval before going public.',
              'success'
            );
          })
          .catch(function () {
            setReviewStatus('Network error while submitting your review. Please try again.', 'error');
          })
          .finally(function () {
            if (submitBtn) submitBtn.disabled = false;
          });
      });
    }

    syncGmailGateUI();
    renderReviewsAndRating();
    loadLiveReviews();
  }

  function initShortlistPage() {
    var grid = document.getElementById('shortlistCardsGrid');
    var form = document.getElementById('shortlistClientForm');
    if (!grid) return;

    var DEFAULT_IDS = ['studio-horizon', 'design-dopamine', 'timber-teak-vad', 'saransh-studio-amd'];
    var emptyEl = document.getElementById('shortlistEmptyState');
    var countBadge = document.getElementById('shortlistCountBadge');
    var formCountPill = document.getElementById('shortlistFormCountPill');
    var recipientsStrip = document.getElementById('shortlistRecipientsStrip');
    var restoreDemoBtn = document.getElementById('shortlistRestoreDemoBtn');
    var statusEl = document.getElementById('shortlistBriefStatus');
    var termsCb = document.getElementById('slTermsCheck');
    var workspace = document.getElementById('shortlistWorkspace');
    var wireSvg = document.getElementById('shortlistWireSvg');
    var targetWrap = document.getElementById('shortlistFormTarget');
    var targetDot = targetWrap ? targetWrap.querySelector('.shortlist-form-port-dot') : null;
    var activeDrag = null;

    function esc(str) {
      return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function readStoredIds() {
      try {
        var raw = localStorage.getItem('archsaga_shortlist_ids');
        if (!raw) return DEFAULT_IDS.slice();
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : DEFAULT_IDS.slice();
      } catch (e) {
        return DEFAULT_IDS.slice();
      }
    }

    function writeStoredIds(ids) {
      try {
        localStorage.setItem('archsaga_shortlist_ids', JSON.stringify(ids));
      } catch (e) {}
    }

    var shortlistedIds = readStoredIds().slice(0, 4);
    var excludedFromBrief = {};

    function seedInitialConnections() {
      excludedFromBrief = {};
      shortlistedIds.forEach(function (id, idx) {
        if (idx > 0) excludedFromBrief[id] = true;
      });
    }
    seedInitialConnections();

    function getShortlistedStudios() {
      return shortlistedIds.map(function (id) {
        for (var i = 0; i < STUDIOS.length; i++) {
          if (STUDIOS[i].id === id) return STUDIOS[i];
        }
        return null;
      }).filter(Boolean);
    }

    function makeBezierD(x1, y1, x2, y2) {
      var dy = Math.max(54, Math.abs(y2 - y1) * 0.52);
      return 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' C ' + x1.toFixed(1) + ' ' + (y1 + dy).toFixed(1) +
        ', ' + x2.toFixed(1) + ' ' + (y2 - dy).toFixed(1) +
        ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
    }

    function drawWires(dragState) {
      if (!workspace || !wireSvg || !targetDot) return;
      var list = getShortlistedStudios();
      if (!list.length) {
        wireSvg.innerHTML = '';
        return;
      }

      var wsRect = workspace.getBoundingClientRect();
      var tRect = targetDot.getBoundingClientRect();
      var tx = tRect.left + tRect.width / 2 - wsRect.left;
      var ty = tRect.top + tRect.height / 2 - wsRect.top;
      var targetAnchorY = ty - 14;

      var parts = [
        '<defs>' +
        '  <marker id="slWireArrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">' +
        '    <path d="M 0 1.2 L 8.5 5 L 0 8.8 z" fill="var(--brand)"></path>' +
        '  </marker>' +
        '</defs>'
      ];

      list.forEach(function (s) {
        var isConnected = !excludedFromBrief[s.id];
        if (!isConnected) return;
        if (dragState && dragState.studioId === s.id) return;

        var dotEl = grid.querySelector('[data-node-dot="' + s.id + '"]');
        if (!dotEl) return;
        var dRect = dotEl.getBoundingClientRect();
        var sx = dRect.left + dRect.width / 2 - wsRect.left;
        var sy = dRect.top + dRect.height / 2 - wsRect.top;
        var d = makeBezierD(sx, sy, tx, targetAnchorY);

        parts.push('<path class="shortlist-wire-glow" d="' + d + '"></path>');
        parts.push('<path class="shortlist-wire-path" d="' + d + '" marker-end="url(#slWireArrow)"></path>');
      });

      if (dragState) {
        var srcDot = grid.querySelector('[data-node-dot="' + dragState.studioId + '"]');
        if (srcDot) {
          var sRect = srcDot.getBoundingClientRect();
          var x1 = sRect.left + sRect.width / 2 - wsRect.left;
          var y1 = sRect.top + sRect.height / 2 - wsRect.top;
          var x2 = dragState.snapped ? tx : dragState.x;
          var y2 = dragState.snapped ? targetAnchorY : dragState.y;
          var previewD = makeBezierD(x1, y1, x2, y2);
          parts.push('<path class="shortlist-wire-glow" d="' + previewD + '"></path>');
          parts.push('<path class="shortlist-wire-preview" d="' + previewD + '" marker-end="url(#slWireArrow)"></path>');
        }
      }

      wireSvg.innerHTML = parts.join('');
    }

    function syncRecipients() {
      var list = getShortlistedStudios();
      var selected = list.filter(function (s) { return !excludedFromBrief[s.id]; });
      if (countBadge) {
        countBadge.textContent = list.length + ' Shortlisted ' + (list.length === 1 ? 'Pick' : 'Picks');
      }
      if (formCountPill) {
        formCountPill.textContent = 'Sending to ' + selected.length + ' ' + (selected.length === 1 ? 'Practice' : 'Practices');
      }
      if (targetWrap) {
        targetWrap.classList.toggle('has-connections', selected.length > 0);
        var portLabel = targetWrap.querySelector('.shortlist-form-port-label');
        if (portLabel) {
          portLabel.textContent = selected.length
            ? (selected.length + ' ' + (selected.length === 1 ? 'Practice' : 'Practices') + ' Connected')
            : 'Drop wire to connect';
        }
      }
      if (recipientsStrip) {
        recipientsStrip.innerHTML = selected.length
          ? selected.map(function (s) {
              return '<span class="shortlist-recipient-chip">' + esc(s.name) + ' &bull; ' + esc(s.city) + '</span>';
            }).join('')
          : '<span class="muted" style="font-size:13px;">No practices connected yet — drag a card&rsquo;s bottom node dot down to the form socket or tick &ldquo;Include in Brief&rdquo;.</span>';
      }
      requestAnimationFrame(function () {
        drawWires(activeDrag);
      });
    }

    function setCardConnectedState(id, connected) {
      if (connected) delete excludedFromBrief[id];
      else excludedFromBrief[id] = true;

      var cardEl = grid.querySelector('[data-sl-card="' + id + '"]');
      if (cardEl) {
        cardEl.classList.toggle('is-excluded', !connected);
        cardEl.classList.toggle('is-connected', connected);
      }
      var cb = grid.querySelector('[data-include-sl="' + id + '"]');
      if (cb) cb.checked = connected;

      var dotEl = grid.querySelector('[data-node-dot="' + id + '"]');
      if (dotEl) {
        dotEl.classList.toggle('is-connected', connected);
        dotEl.setAttribute('aria-pressed', connected ? 'true' : 'false');
      }
      syncRecipients();
    }

    function isNearTargetSocket(clientX, clientY) {
      if (!targetDot) return false;
      var tRect = targetDot.getBoundingClientRect();
      var cx = tRect.left + tRect.width / 2;
      var cy = tRect.top + tRect.height / 2;
      if (Math.hypot(clientX - cx, clientY - cy) <= 78) return true;
      if (targetWrap) {
        var wRect = targetWrap.getBoundingClientRect();
        if (
          clientX >= wRect.left - 36 &&
          clientX <= wRect.right + 36 &&
          clientY >= wRect.top - 36 &&
          clientY <= wRect.bottom + 36
        ) return true;
      }
      if (form) {
        var fRect = form.getBoundingClientRect();
        if (
          clientX >= fRect.left &&
          clientX <= fRect.right &&
          clientY >= fRect.top - 24 &&
          clientY <= fRect.top + 88
        ) return true;
      }
      return false;
    }

    function bindNodeDrag(dotEl) {
      dotEl.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        var studioId = dotEl.getAttribute('data-node-dot');
        var startX = e.clientX;
        var startY = e.clientY;
        var moved = false;

        function onMove(ev) {
          var dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
          if (dist >= 6) {
            moved = true;
            dotEl.classList.add('is-dragging');
          }
          if (!moved || !workspace) return;
          var wsRect = workspace.getBoundingClientRect();
          var snapped = isNearTargetSocket(ev.clientX, ev.clientY);
          activeDrag = {
            studioId: studioId,
            x: ev.clientX - wsRect.left,
            y: ev.clientY - wsRect.top,
            snapped: snapped
          };
          if (targetWrap) targetWrap.classList.toggle('is-hot', snapped);
          if (form) form.classList.toggle('is-drop-hot', snapped);
          drawWires(activeDrag);
        }

        function cleanup() {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          dotEl.classList.remove('is-dragging');
          if (targetWrap) targetWrap.classList.remove('is-hot');
          if (form) form.classList.remove('is-drop-hot');
          activeDrag = null;
        }

        function onUp(ev) {
          var wasSnapped = activeDrag ? activeDrag.snapped : false;
          cleanup();
          if (!moved) {
            var currentlyConnected = !excludedFromBrief[studioId];
            setCardConnectedState(studioId, !currentlyConnected);
          } else {
            var snappedOnDrop = wasSnapped || isNearTargetSocket(ev.clientX, ev.clientY);
            setCardConnectedState(studioId, snappedOnDrop);
          }
        }

        function onCancel() {
          cleanup();
          drawWires(null);
        }

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      });
    }

    function renderShortlist() {
      var list = getShortlistedStudios();
      grid.className = 'shortlist-grid' + (list.length > 0 && list.length < 4 ? (' is-count-' + list.length) : '');

      if (emptyEl) emptyEl.hidden = list.length > 0;
      grid.hidden = list.length === 0;

      grid.innerHTML = list.map(function (s, idx) {
        var isConnected = !excludedFromBrief[s.id];
        var num = idx + 1 < 10 ? ('0' + (idx + 1)) : String(idx + 1);
        return (
          '<article class="shortlist-card' + (isConnected ? ' is-connected' : ' is-excluded') + '" data-sl-card="' + esc(s.id) + '">' +
          '  <div>' +
          '    <div class="shortlist-card-media">' +
          '      <img src="' + esc(s.image) + '" alt="' + esc(s.name) + ' featured project" loading="lazy" />' +
          '      <span class="shortlist-card-index">' + num + ' &bull; ' + esc(s.monogram) + '</span>' +
          '      <button type="button" class="shortlist-remove-btn" data-remove-sl="' + esc(s.id) + '" aria-label="Remove ' + esc(s.name) + ' from shortlist">&times;</button>' +
          '    </div>' +
          '    <div class="shortlist-card-body">' +
          '      <div class="shortlist-card-meta">' +
          '        <span class="studio-badge-category">' + esc(s.category) + '</span>' +
          '        <span class="shortlist-card-rating">' + esc(s.rateLabel) + '</span>' +
          '      </div>' +
          '      <h3>' + esc(s.name) + '</h3>' +
          '      <p class="shortlist-card-loc">' + esc(s.locality + ', ' + s.city) + ' &bull; ' + esc(s.principal) + '</p>' +
          '      <p class="shortlist-card-proj">' + esc(s.services) + '</p>' +
          '    </div>' +
          '  </div>' +
          '  <div class="shortlist-card-foot">' +
          '    <label class="shortlist-include-toggle">' +
          '      <input type="checkbox" data-include-sl="' + esc(s.id) + '"' + (isConnected ? ' checked' : '') + ' />' +
          '      <span>Include in Brief</span>' +
          '    </label>' +
          '    <a href="' + esc(s.profileUrl) + '" class="shortlist-profile-link">View Profile &rarr;</a>' +
          '  </div>' +
          '  <button type="button" class="shortlist-node-dot' + (isConnected ? ' is-connected' : '') + '" data-node-dot="' + esc(s.id) + '" aria-label="Drag to connect ' + esc(s.name) + ' to brief form" aria-pressed="' + (isConnected ? 'true' : 'false') + '" title="Drag down to form socket or click to toggle"></button>' +
          '</article>'
        );
      }).join('');

      grid.querySelectorAll('[data-remove-sl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-remove-sl');
          shortlistedIds = shortlistedIds.filter(function (x) { return x !== id; });
          delete excludedFromBrief[id];
          writeStoredIds(shortlistedIds);
          renderShortlist();
        });
      });

      grid.querySelectorAll('[data-include-sl]').forEach(function (cb) {
        cb.addEventListener('change', function () {
          var id = cb.getAttribute('data-include-sl');
          setCardConnectedState(id, cb.checked);
        });
      });

      grid.querySelectorAll('[data-node-dot]').forEach(bindNodeDrag);

      grid.querySelectorAll('img').forEach(function (img) {
        img.addEventListener('load', function () {
          drawWires(activeDrag);
        });
      });

      syncRecipients();
    }

    if (restoreDemoBtn) {
      restoreDemoBtn.addEventListener('click', function () {
        shortlistedIds = DEFAULT_IDS.slice();
        seedInitialConnections();
        writeStoredIds(shortlistedIds);
        renderShortlist();
      });
    }

    if (form && statusEl) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var activeStudios = getShortlistedStudios().filter(function (s) { return !excludedFromBrief[s.id]; });
        if (!activeStudios.length) {
          statusEl.hidden = false;
          statusEl.className = 'form-preview-result is-error';
          statusEl.textContent = 'Please connect at least one shortlisted practice by dragging its bottom dot to the form socket (or ticking Include in Brief).';
          return;
        }
        if (!form.reportValidity()) return;
        if (termsCb && !termsCb.checked) {
          statusEl.hidden = false;
          statusEl.className = 'form-preview-result is-error';
          statusEl.textContent = 'Please accept Terms & Policy before submitting your shortlist brief.';
          termsCb.focus();
          return;
        }
        var data = new FormData(form);
        var names = activeStudios.map(function (s) { return s.name; }).join(', ');
        var providerIds = activeStudios.map(function (s) { return Number(s.id); }).filter(function (n) { return n > 0; });
        var slBtn = form.querySelector('button[type="submit"]');
        var origSlHtml = slBtn ? slBtn.innerHTML : '';
        if (slBtn) {
          slBtn.disabled = true;
          var spEl = slBtn.querySelector('span');
          if (spEl) spEl.textContent = 'Sending Brief...';
        }
        fetch('/api/public/submit-brief', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            flowType: 'Multi-Provider',
            providerIds: providerIds,
            studioName: activeStudios[0] ? activeStudios[0].name : '',
            name: (data.get('name') || '').trim(),
            email: (data.get('email') || '').trim(),
            city: (data.get('city') || '').trim(),
            typology: data.get('typology') || 'Residential Villa / Bungalow',
            area: (data.get('area') || '').trim(),
            timeline: data.get('timeline') || '',
            notes: (data.get('notes') || '').trim(),
            dpdpConsent: true
          })
        })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || 'Submission failed'); return d; }); })
          .then(function (d) {
            statusEl.hidden = false;
            statusEl.className = 'form-preview-result is-success';
            statusEl.textContent =
              'Brief Submitted (' + (d.leadCode || 'Sent') + '): Dispatched directly from ' +
              (data.get('name') || 'Client') + ' to ' + activeStudios.length + ' shortlisted practice(s): ' + names + '. Zero lead auctions.';
          })
          .catch(function (err) {
            statusEl.hidden = false;
            statusEl.className = 'form-preview-result is-error';
            statusEl.textContent = err.message || 'Unable to submit shortlist brief right now.';
          })
          .finally(function () {
            if (slBtn) {
              slBtn.disabled = false;
              slBtn.innerHTML = origSlHtml;
            }
          });
      });
    }

    window.addEventListener('resize', function () {
      drawWires(activeDrag);
    });

    if (window.ResizeObserver && workspace) {
      var ro = new ResizeObserver(function () {
        drawWires(activeDrag);
      });
      ro.observe(workspace);
    }

    renderShortlist();
  }

  function initDynamicStudioProfile() {
    var seoMatch = window.location.pathname.match(/^\/([a-z]{2})\/(architects|interior-designers|suppliers|agency)\/([a-z0-9-]+)\/?$/);
    var params = new URLSearchParams(window.location.search);
    var idParam = params.get('id');
    var slugParam = params.get('slug') || (seoMatch ? seoMatch[3] : '');
    if (!idParam && !slugParam) return;

    var query = slugParam
      ? ('/api/public/provider?slug=' + encodeURIComponent(slugParam))
      : ('/api/public/provider?id=' + encodeURIComponent(idParam));

    fetch(query)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.provider) return;
        var p = data.provider;
        document.title = p.name + ' — ArchSaga';

        var h1 = document.querySelector('.subpage-hero h1');
        if (h1) h1.textContent = p.name;

        var heroLead = document.querySelector('.subpage-hero-lead strong');
        if (heroLead && p.ownerName) heroLead.textContent = p.ownerName;

        var cityLink = document.querySelector('.breadcrumb-row a[href*="directory.html"]');
        if (cityLink && p.city) {
          cityLink.textContent = p.city;
          cityLink.href = '/directory.html?city=' + encodeURIComponent(p.city);
        }

        var actionsWrap = document.querySelector('.profile-hero-actions');
        if (actionsWrap) actionsWrap.setAttribute('data-studio-id', String(p.id));

        var aboutCopy = document.querySelector('.profile-about-copy');
        if (aboutCopy) {
          var briefText = p.brief && p.brief.trim()
            ? p.brief.trim()
            : (p.name + ' is a verified practice based in ' + [p.city, p.country].filter(Boolean).join(', ') + '.');
          aboutCopy.innerHTML = '<p>' + briefText.replace(/[<>&]/g, function (c) {
            return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c];
          }) + '</p>';
        }

        var specRows = document.querySelectorAll('.profile-spec-row');
        specRows.forEach(function (row) {
          var lbl = (row.querySelector('.profile-spec-label') || {}).textContent || '';
          var valEl = row.children[1];
          if (!valEl) return;
          if (/Category/i.test(lbl)) valEl.textContent = p.category || 'Verified Practice';
          else if (/Certificate|Reg ID/i.test(lbl)) valEl.textContent = p.licenseId || 'Verified by ArchSaga Admin';
          else if (/Location/i.test(lbl)) valEl.textContent = [p.city, p.state, p.country].filter(Boolean).join(', ');
          else if (/Pricing/i.test(lbl)) valEl.textContent = p.rateLabel || 'Ask for Price';
          else if (/Services/i.test(lbl)) {
            valEl.textContent = (Array.isArray(p.servicesList) && p.servicesList.length)
              ? p.servicesList.join(', ')
              : (p.specialty || 'Custom Architectural & Design Services');
          } else if (/Website/i.test(lbl)) {
            if (p.website) {
              valEl.innerHTML = '<a href="' + p.website.replace(/"/g, '&quot;') + '" target="_blank" rel="noopener">' + p.website.replace(/^https?:\/\//, '') + '</a>';
            } else {
              valEl.textContent = 'Verified Practice';
            }
          }
        });

        var logoFrame = document.querySelector('.profile-logo-frame');
        if (logoFrame) {
          if (p.logoUrl) {
            logoFrame.innerHTML = '<img src="' + p.logoUrl.replace(/"/g, '&quot;') + '" alt="' + p.name.replace(/"/g, '&quot;') + ' Logo" style="max-width:100%;max-height:84px;object-fit:contain;" />';
          } else {
            logoFrame.innerHTML = '<span class="profile-logo-mark">' + p.name.slice(0, 14).toUpperCase() + '</span>';
          }
        }
        var logoMetaLoc = document.querySelector('.profile-logo-meta strong');
        if (logoMetaLoc) logoMetaLoc.textContent = [p.city, p.country].filter(Boolean).join(', ');

        var worksGrid = document.querySelector('.profile-card-panel .grid.grid-3');
        if (worksGrid) {
          var projects = Array.isArray(p.projects) ? p.projects : [];
          if (projects.length) {
            worksGrid.innerHTML = projects.map(function (pr) {
              var imgHtml = pr.coverUrl
                ? '<div class="media"><img src="' + pr.coverUrl.replace(/"/g, '&quot;') + '" alt="' + (pr.title || '').replace(/"/g, '&quot;') + '" loading="lazy" /></div>'
                : '';
              return (
                '<article class="case-card" style="background:var(--bg);">' +
                imgHtml +
                '  <div class="copy">' +
                '    <div>' +
                '      <div class="case-card-meta"><span>' + (pr.area || 'Built Work') + '</span></div>' +
                '      <h3>' + (pr.title || 'Project') + '</h3>' +
                '      <p>' + [pr.location, p.city].filter(Boolean).join(', ') + '</p>' +
                '    </div>' +
                (pr.builder ? '<div><span class="builder-credit-chip">' + pr.builder + '</span></div>' : '') +
                '  </div>' +
                '</article>'
              );
            }).join('');
          } else {
            worksGrid.innerHTML = '<p class="muted" style="grid-column:1/-1;margin:0;">No portfolio projects published yet.</p>';
          }
        }

        var rateInput = document.getElementById('calcRateInput');
        if (rateInput && p.feeRate > 0) {
          rateInput.value = String(p.feeRate);
          rateInput.dispatchEvent(new Event('input'));
        }

        var inqTitle = document.querySelector('#profileInquiryForm h3');
        if (inqTitle) inqTitle.textContent = p.name;
        var inqHidden = document.querySelector('#profileInquiryForm input[name="studioName"]');
        if (inqHidden) inqHidden.value = p.name;
      })
      .catch(function () {});
  }

  document.addEventListener('DOMContentLoaded', function () {
    initDirectoryPage();
    initCitiesHubPage();
    initShortlistPage();
    initProfileSwitcher();
    initDynamicStudioProfile();
    initProfileSocialAndReviews();
    initSupportForm();
  });
})();
