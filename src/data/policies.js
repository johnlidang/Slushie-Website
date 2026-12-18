export const POLICIES = [
  {
    id: 'privacy',
    shortLabel: 'Privacy Policy',
    title: 'Privacy Policy (California CCPA / CPRA)',
    effectiveDate: 'Effective December 2026',
    highlights: [
      'We collect only school/district business contact, delivery dock, and Purchase Order information needed to fulfill orders.',
      'Card & ACH payments are processed directly by Stripe (PCI-DSS Level 1) — Tropic Beverage Distributors never stores full card or bank numbers.',
      'We do NOT sell or share school buyer personal information with third parties for cross-context advertising.',
      'California buyers have full CCPA/CPRA rights to access, correct, or delete contact records.',
    ],
    sections: [
      {
        heading: '1. Business & School Contact Information We Collect',
        body: [
          'When a K-12 school district, child nutrition department, charter campus, or booster buyer submits an order or quote request with Tropic Beverage Distributors, we collect business contact and fulfillment details: school or district name, buyer name, work email address, work telephone number, delivery street address, city, ZIP code, delivery zone, Purchase Order (PO) number, and order line-item history.',
          'Local browser storage (localStorage) is used solely to preserve your active Order Cart items across page reloads.',
        ],
      },
      {
        heading: '2. How We Use Information & Stripe Payment Security',
        body: [
          'We use your information strictly to verify warehouse stock, schedule Elk Grove and Northern California route deliveries, issue Net-30 district invoices, maintain equipment warranty/service logs, and send order confirmations.',
          'Online card and ACH payments are handled directly through Stripe Checkout. Payment credentials are encrypted and processed on Stripe’s PCI-DSS Level 1 servers; Tropic Beverage Distributors receives only payment status, Stripe session/intent references, and billing contact metadata.',
        ],
      },
      {
        heading: '3. California Privacy Rights (CCPA / CPRA)',
        body: [
          'Under the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA), California residents and school business contacts have the right to:',
        ],
        bullets: [
          'Right to Know & Access: Request disclosure of the categories and specific pieces of personal information we hold about your buyer profile and order history.',
          'Right to Delete: Request deletion of personal contact details no longer required for active Net-30 accounting, warranty fulfillment, or California public-procurement recordkeeping.',
          'Right to Correct: Request correction of inaccurate district buyer emails, phone numbers, or campus delivery addresses.',
          'Right to Non-Discrimination & No Sale/Sharing: Tropic Beverage Distributors does not sell or share personal information for cross-context behavioral advertising, and never penalizes buyers who exercise privacy rights.',
        ],
      },
      {
        heading: '4. Submitting a California Privacy Request',
        body: [
          'To exercise any CCPA/CPRA right, email orders@tropicbeveragedistributors.example with the subject line "California Privacy Request" or call our Elk Grove office at (916) 555-0194. We verify identity using your district email or recent order reference and respond within 45 calendar days.',
        ],
      },
    ],
  },
  {
    id: 'terms',
    shortLabel: 'Terms & Net-30',
    title: 'Terms of Service & Net-30 PO Terms',
    effectiveDate: 'Effective December 2026',
    highlights: [
      'Approved California K-12 public school districts and pre-qualified accounts receive automatic Net-30 invoice billing.',
      'Instant Stripe Card and ACH checkout is available for booster clubs, charter schools, and single-order buyers.',
      'Bulk case and multi-unit equipment discounts calculate automatically in your Order Cart.',
      'Orders may be modified or cancelled at no charge anytime before route truck dispatch from Elk Grove.',
    ],
    sections: [
      {
        heading: '1. Commercial & Institutional Account Eligibility',
        body: [
          'Tropic Beverage Distributors supplies commercial fruit slushie concentrates, NSF/UL commercial slushie equipment, and cafeteria consumables to K-12 school districts, nutrition services departments, charter campuses, athletic booster programs, and approved commercial foodservice operators across Northern California.',
        ],
      },
      {
        heading: '2. Approved School District Purchase Orders & Net-30 Terms',
        body: [
          'Public K-12 school districts and pre-approved institutional accounts may place orders using an official district Purchase Order (PO) number on Net-30 terms from the date of delivery and invoice issuance.',
          'Invoices are payable via district check, ACH bank transfer, or corporate card. Past-due balances beyond 45 days may pause new Net-30 dispatch until accounts are brought current. Booster organizations or non-district buyers without an established Net-30 line may pay immediately at checkout via Stripe Card or ACH.',
        ],
      },
      {
        heading: '3. Wholesale Pricing, Bulk Tiers & Tax Exemption',
        body: [
          'Displayed prices reflect wholesale case/unit rates in USD. Automatic bulk volume discounts apply per SKU quantity (e.g., 5–9 cases: 6% off; 10+ cases: 12% off; 2–4 commercial machines: 5% off; 5+ machines: 9% off).',
          'Qualifying California K-12 meal program purchases and resale accounts with a valid CDTFA resale/exemption certificate on file are billed according to applicable California tax rules.',
        ],
      },
      {
        heading: '4. Order Modifications & Cancellations',
        body: [
          'Orders can be adjusted or cancelled without penalty prior to staging and truck loading at our Elk Grove warehouse (9240 Laguna Springs Dr, Suite 140, Elk Grove, CA 95758). When an order is cancelled in our dispatch system, allocated inventory is automatically returned to warehouse stock.',
          'Custom-configured pallet orders or non-stock special equipment requests cancelled after dispatch may be subject to carrier return freight.',
        ],
      },
    ],
  },
  {
    id: 'shipping',
    shortLabel: 'Shipping & Returns',
    title: 'Shipping, Delivery & Returns Policy',
    effectiveDate: 'Effective December 2026',
    highlights: [
      'FREE local route delivery on all orders of $500 or more across Elk Grove, Sacramento, and Northern California.',
      'Orders under $500 ship via a flat $45 regional route delivery fee from our Elk Grove hub.',
      'Inspect machines upon delivery and report concealed freight damage within 48 hours for rapid replacement.',
      'Unopened, sealed syrup & concentrate cases are returnable within 30 days on our local route trucks with zero restocking fee.',
    ],
    sections: [
      {
        heading: '1. Elk Grove & Sacramento Local Route Delivery',
        body: [
          'All in-stock concentrates, cups, straws, parts, and commercial machines ship directly from our Elk Grove distribution hub (9240 Laguna Springs Dr, Suite 140, Elk Grove, CA 95758).',
          'We operate scheduled 24–48 hour company-fleet routes covering Elk Grove & Laguna, Sacramento County, Placer & Yolo Counties, Stockton & Lodi, and East & North Bay school districts. Please include loading dock hours, gate codes, or cafeteria receiving door instructions in your order details.',
        ],
      },
      {
        heading: '2. Free Delivery Threshold & Regional Rates',
        body: [
          'Orders with a merchandise subtotal of $500.00 or more qualify for FREE Elk Grove & Northern California local route delivery. Orders under $500.00 incur a flat $45.00 delivery charge.',
          'Commercial slushie machines include liftgate delivery to ground level or your school receiving dock.',
        ],
      },
      {
        heading: '3. Machine Freight Inspection & Damage Reporting',
        body: [
          'Upon delivery of any commercial slushie machine (TB-100, TB-200, TB-300), cafeteria or receiving staff should inspect the outer crate/carton, stainless housing, and clear polycarbonate hoppers before signing the delivery receipt.',
        ],
        bullets: [
          'Visible Damage: Note the damage directly on the driver’s delivery receipt/BOL and photograph the carton before unboxing.',
          'Concealed Damage: Report any internal or concealed transit damage with photos to orders@tropicbeveragedistributors.example or (916) 555-0194 within 48 hours of delivery. We will dispatch a replacement hopper, part, or swap unit at zero cost to your district.',
        ],
      },
      {
        heading: '4. Unopened Syrup & Concentrate Case Returns',
        body: [
          'Unopened, factory-sealed cases of 100% fruit juice concentrates, concession syrups, cups, and wrapped spoon straws may be returned or exchanged within 30 calendar days of delivery in clean, resalable cartons.',
          'Returns picked up during your district’s next scheduled Elk Grove/Sacramento route delivery carry a $0 restocking fee. Opened foodservice jugs, cartons, or broken sleeves cannot be accepted for return under California food safety regulations.',
        ],
      },
    ],
  },
  {
    id: 'warranty',
    shortLabel: 'Warranty & Service',
    title: 'Equipment Warranty & Service Policy',
    effectiveDate: 'Effective December 2026',
    highlights: [
      '2-Year Parts & Labor Warranty + 5-Year Compressor Warranty on TB-100, TB-200, and TB-300 commercial units.',
      'Elk Grove & Sacramento County campuses receive next-business-day (within 24 business hours) technician response.',
      'Complimentary loaner slushie machine provided for qualifying K-12 meal programs during multi-day bench repairs.',
      'Local Elk Grove stock of food-grade gaskets, piston O-rings, and auger springs prevents lunch-line downtime.',
    ],
    sections: [
      {
        heading: '1. Commercial Machine Warranty Coverage',
        body: [
          'Every new TB-100 Single-Bowl, TB-200 Double-Bowl, and TB-300 Triple-Bowl commercial slushie machine sold by Tropic Beverage Distributors is backed by:',
        ],
        bullets: [
          '2-Year Parts & Labor Warranty covering auger motors, evaporator seals, electronic thermostats, dispense levers, and electrical controls under normal school foodservice use.',
          '5-Year Compressor Warranty covering the sealed refrigeration compressor.',
          '90-Day Wear-Part Coverage on initial polycarbonate bowls, drip trays, and factory silicone gaskets.',
        ],
      },
      {
        heading: '2. Local Elk Grove Technician Response Times',
        body: [
          'Because our service bench and spare-parts inventory are located right in Elk Grove, CA, schools never wait weeks for out-of-state parts:',
        ],
        bullets: [
          'Elk Grove & Sacramento County Campuses: Phone/remote triage within 2 business hours and on-site technician dispatch within 24 business hours (next business day).',
          'Outlying Northern California Districts (Placer, Yolo, San Joaquin & Bay Area): On-site technician visit or pre-staged swap dispatch within 48 business hours.',
        ],
      },
      {
        heading: '3. K-12 Loaner Machine Program',
        body: [
          'We understand that a broken slushie dispenser during lunch service means lost Smart Snacks fruit participation and student revenue. For active K-12 school accounts purchasing Tropic Beverage Distributors concentrates, if a warranted machine must be pulled to our Elk Grove shop for multi-day repair, we provide a sanitized, comparable loaner unit at no equipment rental charge (subject to local route availability).',
        ],
      },
      {
        heading: '4. Preventative Maintenance & Warranty Exclusions',
        body: [
          'To keep warranty coverage valid, campuses should follow our included Brix calibration guide (4:1 ratio for 100% fruit juice bases; 5:1 for concession syrups—never freeze plain water without syrup, which can lock and damage the auger), sanitize bowls weekly with food-safe sanitizer, and replace bowl seal & gasket kits every 6–12 months.',
          'Warranty does not cover damage from improper electrical supply (e.g., ungrounded extension cords or wrong voltage), freezing non-approved dairy/solid mix-ins, or physical impact/drops.',
        ],
      },
    ],
  },
];

export function getPolicyById(id) {
  return POLICIES.find((p) => p.id === id) || POLICIES[0];
}
