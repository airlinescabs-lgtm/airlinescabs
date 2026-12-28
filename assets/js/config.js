/**
 * AIRLINES CABS — Centralized Company Configuration (js/config.js)
 *
 * Verified company contact details, logo paths, and fleet registry.
 * Updating values here updates the header, footer, booking workflow,
 * Call Now buttons, and WhatsApp integration across all pages.
 */
(function (global) {
  'use strict';

  var config = {
    companyName: 'AIRLINES CABS',
    tagline: 'Airport, Local & Outstation Cab Services',
    siteUrl: 'https://www.airlinescabs.com',

    // Multi-page production mode
    homeOnlyDemo: false,

    // Official WebP logo assets (same original logo across header, footer, and all devices)
    logoDarkPath: 'assets/images/logo/airlines-cabs-logo.webp',
    logoLightPath: 'assets/images/logo/airlines-cabs-logo.webp',

    // Verified Contact Information
    phoneDisplay: 'Mahesh: 9071541910 | Saheb Gowda: 7337765870 / 815182489',
    phoneDigits: '919071541910',
    whatsappDisplay: '7337765870',
    whatsappDigits: '917337765870',
    email: 'airlinescabs@gmail.com',
    officeAddress: "No. 75, Durga Nilaya, 3rd Cross, 7th 'A' Main Road, Escorts Layout, Attur, Yelahanka, Bengaluru-560064",
    serviceArea: 'Bengaluru, Karnataka & South India Outstation Corridors',
    operatingHours: '',

    // Verified Social Media URLs (only populated links are displayed in the footer)
    socialLinks: {
      facebook: '',
      instagram: '',
      linkedin: '',
      youtube: '',
      x: ''
    },

    // Verified Company Vehicle Models & Genuine Gallery Assets ONLY
    verifiedVehicles: [
      {
        id: 'innova-crysta',
        name: 'Toyota Innova Crysta',
        group: 'suv-mpv',
        category: 'Multi-Purpose / SUV',
        slug: 'fleet/innova-crysta/',
        seats: '6+1 / 7+1 Seater',
        luggage: '300L-991L (Rear Folded)',
        specs: [
          '7-seater layout (2nd-row captain & bench trims)',
          'Dual-zone & rear row AC vents with charging ports',
          '178 mm ground clearance for highway & ghat roads',
          'Chauffeur-driven BLR airport, city & outstation SUV'
        ],
        gallery: [
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-white-side-right.webp', view: 'Side Exterior View', caption: 'White Toyota Innova Crysta side exterior profile' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-white-front-exterior.webp', view: 'Front Exterior View', caption: 'White Innova Crysta front grille and bumper view' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-white-rear-exterior.webp', view: 'Rear Exterior View', caption: 'White Innova Crysta 2.4 G rear view' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-white-side-left.webp', view: 'Side View', caption: 'White Innova Crysta left exterior profile' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-white-front-row.webp', view: 'Front-Row Seating', caption: 'Front-row driver and passenger seats with dashboard' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-white-second-row.webp', view: 'Second-Row Seating', caption: 'Second-row passenger bench seating' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-white-third-row.webp', view: 'Third-Row Seating', caption: 'Third-row passenger seating layout' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-silver-front-exterior.webp', view: 'Front Exterior (Silver)', caption: 'Silver Toyota Innova Crysta front view' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-silver-rear-exterior.webp', view: 'Rear Exterior (Silver)', caption: 'Silver Innova Crysta rear tailgate view' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-silver-rear-side.webp', view: 'Rear-Side View', caption: 'Silver Innova Crysta rear three-quarter angle' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-silver-interior-full.webp', view: 'Complete Interior View', caption: 'Tan leatherette full passenger cabin arrangement' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-silver-front-row.webp', view: 'Front-Row Seating', caption: 'Front-row tan leatherette cabin and cockpit' },
          { src: 'assets/images/vehicle%20images/toyota-innova-crysta/crysta-silver-second-row.webp', view: 'Second-Row Seating', caption: 'Tan leatherette second-row passenger seating' }
        ]
      },
      {
        id: 'innova-hybrid',
        name: 'Toyota Innova Hybrid',
        group: 'suv-mpv',
        category: 'Strong Hybrid MPV / SUV',
        slug: 'fleet/innova-hybrid/',
        seats: '6+1 / 7+1 Seater',
        luggage: '~300L Boot (Expandable)',
        specs: [
          'Self-charging strong hybrid with automatic drive',
          'Panoramic glass sunroof & ambient interior',
          '6-seater captain seats or 7-seater configuration',
          'Multi-row climate control & highway safety tech'
        ],
        gallery: [
          { src: 'assets/images/vehicle%20images/toyota-innova-hybrid/hycross-front-exterior.webp', view: 'Front Exterior View', caption: 'Toyota Innova Hycross Hybrid front three-quarter view' },
          { src: 'assets/images/vehicle%20images/toyota-innova-hybrid/hycross-top-front-sunroof.webp', view: 'Front & Sunroof Exterior', caption: 'Front fascia and panoramic glass sunroof exterior view' },
          { src: 'assets/images/vehicle%20images/toyota-innova-hybrid/hycross-rear-exterior.webp', view: 'Rear Exterior View', caption: 'Innova Hycross VX Hybrid rear tailgate view' },
          { src: 'assets/images/vehicle%20images/toyota-innova-hybrid/hycross-rear-side.webp', view: 'Rear-Side View', caption: 'Innova Hycross Hybrid rear-left side profile' },
          { src: 'assets/images/vehicle%20images/toyota-innova-hybrid/hycross-interior-sunroof.webp', view: 'Complete Interior View', caption: 'Full cabin view with panoramic glass roof and console' },
          { src: 'assets/images/vehicle%20images/toyota-innova-hybrid/hycross-front-row.webp', view: 'Front-Row Seating', caption: 'Front-row seats and automatic transmission console' },
          { src: 'assets/images/vehicle%20images/toyota-innova-hybrid/hycross-second-row.webp', view: 'Second-Row Seating', caption: 'Second-row passenger seating and legroom' }
        ]
      },
      {
        id: 'ertiga',
        name: 'Maruti Suzuki Ertiga',
        group: 'suv-mpv',
        category: '7-Seater MPV',
        slug: 'fleet/ertiga/',
        seats: '6+1 / 7-Seater MPV',
        luggage: '209L Boot (Expandable)',
        specs: [
          'Practical 3-row 7-seater MPV cabin layout',
          'Quilted beige upholstery & rear AC vents',
          '1.5L petrol / CNG fuel-efficient city & outstation drive',
          '178-185 mm ground clearance for Bengaluru roads'
        ],
        gallery: [
          { src: 'assets/images/vehicle%20images/maruti-suzuki-ertiga/ertiga-front-exterior.webp', view: 'Front Exterior View', caption: 'White Maruti Suzuki Ertiga front exterior view' },
          { src: 'assets/images/vehicle%20images/maruti-suzuki-ertiga/ertiga-interior-full.webp', view: 'Complete Interior View', caption: 'Full interior view looking toward dashboard and front cabin' },
          { src: 'assets/images/vehicle%20images/maruti-suzuki-ertiga/ertiga-second-row.webp', view: 'Second-Row Seating', caption: 'Beige quilted second-row seating and passenger legroom' }
        ]
      },
      {
        id: 'etios',
        name: 'Toyota Etios',
        group: 'sedan',
        category: 'Executive Sedan',
        slug: 'fleet/etios/',
        seats: '4+1 Passenger Sedan',
        luggage: 'Deep Sedan Trunk (~2-3 Suitcases)',
        specs: [
          'Comfortable 4-passenger + chauffeur sedan',
          'Dual-tone cabin with supportive wide rear bench',
          'Deep luggage boot ideal for BLR Airport transfers',
          'Agile city maneuvering & smooth highway stability'
        ],
        gallery: [
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-front-side-upright.webp', view: 'Front Three-Quarter View', caption: 'Silver Toyota Etios front-side exterior view' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-front-quarter.webp', view: 'Front-Left Exterior', caption: 'Toyota Etios parked front three-quarter angle' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-front-exterior.webp', view: 'Front Exterior View', caption: 'Toyota Etios front grille and headlamps' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-side-exterior.webp', view: 'Side View', caption: 'Toyota Etios full side profile' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-rear-exterior.webp', view: 'Rear Exterior View', caption: 'Toyota Etios rear profile and boot view' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-interior-dashboard.webp', view: 'Complete Interior View', caption: 'Dashboard, infotainment display and front interior' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-front-row.webp', view: 'Front-Row Seating', caption: 'Dual-tone front-row seats and console' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-front-seat-detail.webp', view: 'Front Seat & Armrest', caption: 'Driver seat and quilted center armrest' },
          { src: 'assets/images/vehicle%20images/toyota-etios/etios-second-row.webp', view: 'Second-Row Seating', caption: 'Rear passenger bench seat with dual-tone upholstery' }
        ]
      },
      {
        id: 'swift-dzire',
        name: 'Maruti Suzuki Swift Dzire',
        group: 'sedan',
        category: 'Executive Sedan',
        slug: 'fleet/swift-dzire/',
        seats: 'Up to 4 Passengers + Chauffeur',
        luggage: '382L (Petrol) / 180-200L (CNG)',
        specs: [
          'Compact 4-passenger AC sedan for city & airport rides',
          '382L petrol boot (180-200L on CNG variants)',
          '4.8 m tight city turning radius',
          'Dual-tone cabin with rear AC vents'
        ],
        gallery: [
          { src: 'assets/images/vehicle%20images/maruti-suzuki-swift-dzire/dzire-front-exterior.webp', view: 'Front Three-Quarter View', caption: 'White Maruti Suzuki Swift Dzire front exterior three-quarter angle' },
          { src: 'assets/images/vehicle%20images/maruti-suzuki-swift-dzire/dzire-side-exterior.webp', view: 'Side Exterior View', caption: 'White Maruti Suzuki Swift Dzire full side profile' },
          { src: 'assets/images/vehicle%20images/maruti-suzuki-swift-dzire/dzire-rear-exterior.webp', view: 'Rear Exterior View', caption: 'White Maruti Suzuki Swift Dzire rear three-quarter view' },
          { src: 'assets/images/vehicle%20images/maruti-suzuki-swift-dzire/dzire-interior-front.webp', view: 'Complete Interior View', caption: 'Dual-tone dashboard, steering wheel and front passenger seats' },
          { src: 'assets/images/vehicle%20images/maruti-suzuki-swift-dzire/dzire-second-row.webp', view: 'Second-Row Seating', caption: 'Beige fabric rear passenger bench seat with rear AC vents' }
        ]
      },
      {
        id: 'tempo-traveller',
        name: 'Tempo Traveller',
        group: 'group',
        category: 'Group Travel Van (9-26 Seater)',
        slug: 'fleet/tempo-traveller/',
        seats: '9 to 26 Seater Variants',
        luggage: 'Dedicated Boot + Roof Carrier',
        specs: [
          'High-roof passenger van with standing aisle headroom',
          'Reclining pushback & 1x1 Maharaja seating options',
          'Individual AC vents, LED TV & wooden overhead trim',
          'Ideal for group outstation, weddings & airport shuttles'
        ],
        gallery: [
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-passenger-seating-1.webp', view: 'Passenger Seating Arrangement', caption: 'Luxury pushback seating arrangement and full center aisle' },
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-passenger-seating-2.webp', view: 'Reclining Seating & Aisle', caption: '2x1 pushback passenger seating looking toward rear' },
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-rear-seating.webp', view: 'Rear-Row Seating', caption: 'Rear-row passenger seats and wide highway windows' },
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-cabin-aisle-front.webp', view: 'Complete Interior View', caption: 'Interior view looking forward toward TV and driver cockpit' },
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-ceiling-interior.webp', view: 'Ceiling, AC Vents & Racks', caption: 'Interior roof trim, overhead storage racks and AC louvers' },
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-maharaja-interior.webp', view: 'Maharaja Seating Layout', caption: 'Full-height cabin view of pushback and rear row seats' },
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-executive-seating.webp', view: 'Executive Pushback Cabin', caption: 'Quilted beige pushback seats with red carpet aisle' },
          { src: 'assets/images/vehicle%20images/tempo-traveller/tempo-infotainment-cabin.webp', view: 'Onboard TV & Cabin Interior', caption: 'Onboard LED television and wooden cabin trim' }
        ]
      }
    ]
  };

  config.findVehicle = function (query) {
    if (!query) return null;
    var q = String(query).trim().toLowerCase();
    for (var i = 0; i < config.verifiedVehicles.length; i++) {
      var v = config.verifiedVehicles[i];
      if (v.id === q || v.name.toLowerCase() === q) return v;
    }
    for (var j = 0; j < config.verifiedVehicles.length; j++) {
      var v2 = config.verifiedVehicles[j];
      if (q.indexOf(v2.name.toLowerCase()) !== -1 || v2.name.toLowerCase().indexOf(q) !== -1) {
        return v2;
      }
    }
    return null;
  };

  config.hasPhone = function () {
    return typeof config.phoneDigits === 'string' && config.phoneDigits.replace(/\D/g, '').length >= 10;
  };

  config.hasWhatsApp = function () {
    return typeof config.whatsappDigits === 'string' && config.whatsappDigits.replace(/\D/g, '').length >= 10;
  };

  config.hasEmail = function () {
    return typeof config.email === 'string' && config.email.indexOf('@') > 0;
  };

  config.hasAddress = function () {
    return typeof config.officeAddress === 'string' && config.officeAddress.trim().length > 0;
  };

  config.getCleanPhone = function () {
    return config.phoneDigits.replace(/\D/g, '');
  };

  config.getCleanWhatsApp = function () {
    return config.whatsappDigits.replace(/\D/g, '');
  };

  config.buildWhatsAppUrl = function (message) {
    var digits = config.getCleanWhatsApp();
    if (!digits) return '';
    var encoded = encodeURIComponent(message || '');
    return 'https://wa.me/' + digits + (encoded ? '?text=' + encoded : '');
  };

  global.AIRLINES_CABS_CONFIG = config;
})(window);
