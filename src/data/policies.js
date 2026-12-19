import { STORE_CONFIG } from './storeConfig.js';

export const POLICIES = [
  {
    id: 'privacy',
    shortLabel: 'Privacy Policy',
    title: 'Privacy Policy (California CCPA / CPRA)',
    effectiveDate: 'Effective December 2026',
    highlights: [
      'We collect only school/district contact, campus count, and delivery dock details needed to coordinate consortium inquiries and scheduled service.',
      'We do NOT sell or share school district contact information with third parties for cross-context behavioral advertising.',
      'California Nutrition Directors and school contacts have full CCPA/CPRA rights to access, correct, or delete contact records.',
      'Requests are verified directly through your district email and fulfilled within 45 calendar days.',
    ],
    sections: [
      {
        heading: '1. District & Contact Information We Collect',
        body: [
          'When a California K-12 school district, child nutrition services director, or procurement coordinator submits a Consortium Partnership or Equipment Placement inquiry with Tropic Beverage Distributors, we collect business contact and program details: School District Name, Contact Name and Title, Work Email Address, Work Telephone Number, Number of Campuses, requested program materials (such as machine placement, sample kits, W-9/Smart Snacks PFS packets, or piggyback bid information), and campus delivery instructions.',
          'Browser storage may be used locally to preserve submitted inquiry references during your session; we do not track visitors across external sites or serve third-party ad trackers.',
        ],
      },
      {
        heading: '2. How We Use District Information',
        body: [
          'We use your information strictly to prepare consortium participation proposals, share W-9 and USDA Smart Snacks Product Formulation Statements (PFS), coordinate complimentary sample kits, schedule commercial equipment placement and preventative maintenance, and manage Elk Grove and Northern California route deliveries.',
        ],
      },
      {
        heading: '3. California Privacy Rights (CCPA / CPRA)',
        body: [
          'Under the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA), California residents and school district business contacts have the right to:',
        ],
        bullets: [
          'Right to Know & Access: Request disclosure of the categories and specific pieces of personal information we hold about your district contact profile and program correspondence.',
          'Right to Delete: Request deletion of personal contact details no longer required for active consortium agreements, equipment placement records, or California public-procurement recordkeeping.',
          'Right to Correct: Request correction of inaccurate district emails, phone numbers, titles, or campus delivery addresses.',
          'Right to Non-Discrimination & No Sale/Sharing: Tropic Beverage Distributors does not sell or share personal information for cross-context behavioral advertising, and never penalizes districts or contacts who exercise privacy rights.',
        ],
      },
      {
        heading: '4. Submitting a California Privacy Request',
        body: [
          `To exercise any CCPA/CPRA right, email ${STORE_CONFIG.email} with the subject line "California Privacy Request" or call our Elk Grove office at ${STORE_CONFIG.phone}. We verify identity using your district email or inquiry reference and respond within 45 calendar days.`,
        ],
      },
    ],
  },
  {
    id: 'terms',
    shortLabel: 'Consortium Terms',
    title: 'Terms of Service & Consortium Program Terms',
    effectiveDate: 'Effective December 2026',
    highlights: [
      'Open to California K-12 public school districts, county offices of education, and approved charter nutrition programs.',
      'Districts may join directly or piggyback on eligible cooperative / consortium contract documentation.',
      'Turnkey equipment placement is paired with scheduled supply of USDA Smart Snacks 100% fruit juice concentrates.',
      'Approved California school districts are billed via official District Purchase Orders on Net-30 terms.',
    ],
    sections: [
      {
        heading: '1. Consortium & Institutional Eligibility',
        body: [
          'Tropic Beverage Distributors partners with California K-12 school districts, Child Nutrition Services departments, and public school food authorities through our School District Beverage Consortium & Equipment Placement Program.',
          'Program terms, approved equipment allocations, and product specifications are finalized in writing with each participating district prior to campus installation.',
        ],
      },
      {
        heading: '2. Consortium Participation & Piggyback Contracts',
        body: [
          'Eligible California school districts may participate by enrolling in our regional beverage consortium or utilizing approved piggybackable contract documentation where permitted under California Public Contract Code.',
          'Upon request, our Elk Grove team provides complete vendor onboarding packets including a signed W-9, USDA Smart Snacks Product Formulation Statements (PFS), 1/2-cup fruit crediting sheets, and applicable consortium/piggyback documentation.',
        ],
      },
      {
        heading: '3. District Purchase Orders & Net-30 Institutional Billing',
        body: [
          'Participating public K-12 school districts operate under official District Purchase Orders (POs) with standard Net-30 invoice terms from the date of route delivery and invoice issuance.',
          'Invoices are payable via district check or ACH transfer. Qualifying California K-12 child nutrition meal program purchases are billed in accordance with applicable California tax and exemption rules.',
        ],
      },
      {
        heading: '4. Program Schedule Adjustments & Cancellations',
        body: [
          'Participating districts may adjust scheduled concentrate delivery quantities, pause deliveries during school breaks or summer recesses, or modify campus counts with advance notice prior to route truck staging in Elk Grove.',
        ],
      },
    ],
  },
  {
    id: 'delivery',
    shortLabel: 'Delivery & Service',
    title: 'Delivery & Service Policy',
    effectiveDate: 'Effective December 2026',
    highlights: [
      'Direct company-fleet route delivery from our Elk Grove, CA distribution hub across Northern California school districts.',
      'Predictable weekly and bi-weekly route schedules tailored to cafeteria receiving hours and central kitchens.',
      'Liftgate delivery to ground level or school loading docks for all placed commercial slushie equipment.',
      'Unopened, factory-sealed 100% fruit juice concentrate cases may be exchanged or returned on your next route truck with zero restocking fee.',
    ],
    sections: [
      {
        heading: '1. Elk Grove & Northern California Route Delivery',
        body: [
          `All 100% fruit juice concentrates, portion-control cups, wrapped spoon straws, and commercial equipment ship directly from our Elk Grove distribution hub (${STORE_CONFIG.warehouseAddress}).`,
          'Our dedicated route drivers serve Elk Grove & Laguna, Sacramento County, Placer & Yolo Counties, Stockton & Lodi, and East & North Bay school districts on consistent schedules coordinated with your Child Nutrition Services team.',
        ],
      },
      {
        heading: '2. Cafeteria Receiving & Holiday Schedules',
        body: [
          'During district onboarding, we record campus loading dock hours, gate access codes, and central kitchen vs. site-by-site delivery preferences. Scheduled deliveries automatically pause or shift around school holidays, minimum days, and summer breaks per your district calendar.',
        ],
      },
      {
        heading: '3. Delivery Inspection & Transit Protection',
        body: [
          'Upon delivery of placed equipment or supply pallets, receiving staff should verify carton counts and inspect equipment housing and polycarbonate hoppers.',
        ],
        bullets: [
          'Visible Transit Issues: Note any carton or machine exterior issue on the driver delivery receipt.',
          `Concealed Damage or Shortages: Contact our Elk Grove dispatch desk at ${STORE_CONFIG.email} or ${STORE_CONFIG.phone} within 48 hours and we will replace the item or swap equipment promptly at zero cost to the district.`,
        ],
      },
      {
        heading: '4. Unopened Case Exchanges & Returns',
        body: [
          'Unopened, factory-sealed cases of 100% fruit juice concentrates, cups, and wrapped spoon straws in clean, resalable cartons may be returned or exchanged within 30 calendar days on your next scheduled route delivery with zero restocking fee. Opened foodservice cartons or broken sleeves cannot be returned under California food safety regulations.',
        ],
      },
    ],
  },
  {
    id: 'equipment',
    shortLabel: 'Equipment Placement',
    title: 'Equipment Placement & Maintenance Policy',
    effectiveDate: 'Effective December 2026',
    highlights: [
      'Turnkey placement of NSF/UL commercial slushie machines (TB-100, TB-200, TB-300) for participating consortium districts.',
      'Includes delivery, countertop placement, Brix calibration, and cafeteria staff sanitation & operation training.',
      'Elk Grove & Sacramento County campuses receive next-business-day (within 24 business hours) technician response.',
      'Complimentary sanitized loaner machine provided during multi-day repairs so lunch service never stops.',
    ],
    sections: [
      {
        heading: '1. Turnkey Commercial Equipment Placement',
        body: [
          'Under our Consortium Equipment Placement Program, Tropic Beverage Distributors places NSF-6 and UL/cUL certified commercial slushie machines (TB-100 Single-Bowl, TB-200 Double-Bowl, and TB-300 Triple-Bowl) at participating school cafeterias.',
          'Placement terms are tailored to campus enrollment and projected volume, with ongoing scheduled supply of our USDA Smart Snacks 100% fruit juice concentrates.',
        ],
      },
      {
        heading: '2. Installation, Brix Calibration & Staff Training',
        body: [
          'Every placed machine includes delivery to your cafeteria counter, electrical verification (standard 115V NEMA 5-15P for TB-100/TB-200; dedicated 20A circuit for TB-300), initial Brix calibration training (4:1 ratio for 100% fruit juice concentrates), and laminated weekly cleaning checklists for site staff.',
        ],
      },
      {
        heading: '3. Preventative Maintenance & 24–48 Hr Technician Support',
        body: [
          'Because our service shop and spare-parts inventory (food-grade silicone gaskets, piston O-rings, auger springs, and evaporator seals) are stocked locally in Elk Grove, CA, districts never wait weeks for out-of-state service:',
        ],
        bullets: [
          'Elk Grove & Sacramento County Campuses: Remote triage within 2 business hours and on-site technician dispatch within 24 business hours (next business day).',
          'Outlying Northern California Districts (Placer, Yolo, San Joaquin & Bay Area): On-site technician visit or pre-staged unit swap within 48 business hours.',
        ],
      },
      {
        heading: '4. Complimentary Loaner Machine Guarantee & Care Guidelines',
        body: [
          'If a placed machine requires multi-day bench service at our Elk Grove shop, we provide a sanitized, comparable loaner dispenser at no equipment charge so your campus maintains daily Smart Snacks fruit participation.',
          'To keep placed equipment operating safely and prevent auger lockups, cafeteria teams should always mix 100% fruit juice concentrates at the specified 4:1 ratio (never freeze plain water in a hopper), sanitize bowls weekly with food-safe sanitizer, and plug units directly into grounded wall outlets without unrated extension cords.',
        ],
      },
    ],
  },
];

const POLICY_ALIASES = {
  shipping: 'delivery',
  warranty: 'equipment',
};

export function getPolicyById(id) {
  const resolvedId = POLICY_ALIASES[id] || id;
  return POLICIES.find((p) => p.id === resolvedId) || POLICIES[0];
}
