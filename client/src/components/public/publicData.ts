import { BlogPost, GalleryItem, FaqItem, CustomerAddress } from './types.js';

export const INITIAL_ANNOUNCEMENTS = [
  '⚡ Free 2-Hour Express Delivery on orders above ₹499 across Mumbai Central & suburbs!',
  '🎁 New Customer Welcome Offer: Use code MEDI15 for Flat 15% OFF on first medicine purchase!',
  '🩺 Free Blood Pressure & Glucose Screening Camp this Saturday at Mediseba Flagship Store.',
  '❄️ Guaranteed 2°C–8°C Cold-Chain insulated packaging for Insulin and Vaccines.'
];

export const INITIAL_BLOGS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'Managing Seasonal Viral Fevers: Prevention, Symptoms & Safe OTC Care',
    excerpt: 'Comprehensive guidance from licensed clinical pharmacists on how to navigate seasonal weather transitions, stay hydrated, and use fever reducers responsibly.',
    content: `With sudden changes in seasonal weather, seasonal influenza, respiratory syncytial viruses, and mild viral fevers often spike. 

### Key Clinical Guidance:
1. **Hydration First**: Fever accelerates insensible fluid loss. Maintain high oral electrolyte balance using standard WHO-approved Oral Rehydration Salts (ORS) alongside warm fluids.
2. **Responsible Antipyretic Use**: Paracetamol (Acetaminophen) remains the safest primary line for temperature control. Never exceed 4,000 mg in 24 hours. Avoid combining multiple over-the-counter flu syrups without checking their paracetamol content to prevent accidental liver toxicity.
3. **Red Flag Symptoms**: Seek immediate emergency medical attention if temperature persists beyond 72 hours, is accompanied by severe neck stiffness, breathing difficulty, or skin rashes.
4. **Antibiotics Warning**: Viral infections do not respond to antibiotics. Taking unprescribed azithromycin or amoxicillin accelerates antimicrobial resistance without treating viral symptoms.`,
    category: 'Seasonal Care',
    author: 'Dr. Enzo Fernandez, PharmD',
    authorRole: 'Chief Clinical Pharmacist',
    date: 'Feb 24, 2026',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80',
    featured: true,
    tags: ['Viral Fever', 'Hydration', 'Paracetamol', 'Winter Care']
  },
  {
    id: 'blog-2',
    title: 'How to Store Temperature-Sensitive Medicines: Cold-Chain Rules for Insulin & Biologics',
    excerpt: 'Crucial rules on preserving drug potency at home. Avoid common refrigerator mistakes that render insulin and eye drops completely ineffective.',
    content: `Thermolabile medications such as insulins, erythropoietin, monoclonal antibodies, and biological eye drops lose therapeutic potency if exposed to temperatures above 8°C or freezing below 0°C.

### Essential Home Storage Rules:
- **Never Store in the Refrigerator Door**: Opening and closing causes violent temperature fluctuations between 4°C and 14°C. Always store in the middle shelf towards the back.
- **Avoid the Freezer Back Wall**: Direct contact with iced walls causes microscopic crystallization that irrevocably destroys protein structures.
- **In-Use Insulin Room Temperature Grace**: Once unsealed, an insulin vial or pen can be maintained at room temperature (below 25°C) away from direct sunlight for up to 28 days.
- **Traveling Safely**: Use certified medical cooler pouches with refrigerated gel packs wrapped in a hand towel so direct ice contact does not freeze the vial.`,
    category: 'Storage & Safety',
    author: 'Sneha Rao, M.Pharm',
    authorRole: 'Quality & Regulatory Head',
    date: 'Feb 19, 2026',
    readTime: '5 min read',
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
    tags: ['Insulin', 'Cold Chain', 'Safety', 'Storage']
  },
  {
    id: 'blog-3',
    title: 'Generic vs. Branded Medicines: Understanding Bioequivalence & Real Cost Savings',
    excerpt: 'Demystifying the science of generic equivalents under the Jan Aushadhi & Indian Pharmacopoeia standards. Save up to 70% without sacrificing safety.',
    content: `Many patients question whether a ₹40 generic strip can treat high blood pressure as effectively as a ₹160 branded equivalent.

### What is Bioequivalence?
Under Drug Controller General of India (DCGI) regulations, a generic drug must demonstrate identical rate and extent of systemic absorption (90%–110% bioequivalence window) as the originator formulation.

- **Identical Active Ingredients**: The molecule, dosage, purity, route of administration, and therapeutic intent are 100% identical.
- **Why are Generics Cheaper?**: Generic manufacturers do not bear the astronomical clinical trial and patent marketing overheads that original innovators invest.
- **Trusting the Pharmacist**: When your doctor prescribes generic molecules, our licensed pharmacists dispense only DCGI-audited Schedule H certified batches with valid Certificates of Analysis (COA).`,
    category: 'Prescription Guide',
    author: 'Rahul Deshmukh',
    authorRole: 'Registered Pharmacist',
    date: 'Feb 14, 2026',
    readTime: '3 min read',
    imageUrl: 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=800&auto=format&fit=crop&q=80',
    tags: ['Generics', 'Jan Aushadhi', 'Prescriptions', 'Savings']
  },
  {
    id: 'blog-4',
    title: 'The Essential Home First Aid Kit: What Every Family Must Have in 2026',
    excerpt: 'From digital pulse oximeters to hydrogel burn dressings and antiseptic sprays, here is the clinical checklist for immediate family emergency readiness.',
    content: `Every home should possess a dedicated, organized First Aid emergency box positioned out of children’s reach yet readily accessible during sudden injuries or acute illnesses.

### Essential Checklist:
1. **Wound Care**: Sterile non-adherent gauze pads, Micropore hypoallergenic surgical tape, Povidone-Iodine antiseptic ointment, and elastic crepe bandages for sprains.
2. **Burn Relief**: Silver Sulfadiazine cream and cool hydrogel pads. Never apply butter or toothpaste to burns.
3. **Basic Diagnostics**: Validated infrared non-contact digital thermometer, calibrated finger pulse oximeter, and an automated upper-arm BP monitor.
4. **Emergency Contact Card**: Always tape local pharmacy hotline, nearest 24/7 cardiac emergency casualty desk, and ambulance numbers on the box lid.`,
    category: 'First Aid',
    author: 'Aarav Mehta',
    authorRole: 'Health Educator & Paramedic',
    date: 'Feb 08, 2026',
    readTime: '4 min read',
    imageUrl: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=800&auto=format&fit=crop&q=80',
    tags: ['First Aid', 'Emergency', 'Home Health', 'Checklist']
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Mediseba Flagship Store Grand Inauguration — Mumbai Central',
    category: 'Flagship Stores',
    date: 'January 2026',
    location: 'Mumbai Central High Street',
    imageUrl: 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=800&auto=format&fit=crop&q=80',
    description: 'Launch of our state-of-the-art pharmacy supermart with dedicated cleanrooms, automated dispensing counters, and cold-chain vaccine storage.'
  },
  {
    id: 'gal-2',
    title: 'Community Geriatric & Diabetic Health Screening Camp',
    category: 'Medical Camps',
    date: 'February 2026',
    location: 'Worli Community Center, Mumbai',
    imageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&auto=format&fit=crop&q=80',
    description: 'Providing over 450 senior citizens with complimentary blood glucose profiling, ECG screenings, and free medication compliance consultation.'
  },
  {
    id: 'gal-3',
    title: 'State Pharmacy Council Excellence in Patient Care Award 2025',
    category: 'Awards & Accreditations',
    date: 'December 2025',
    location: 'Maharashtra Council Convention Hall',
    imageUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=800&auto=format&fit=crop&q=80',
    description: 'Honored with the Prestigious Retail Pharmacy Leadership Award for zero dispensing errors and 100% adherence to Schedule H1 drug logging.'
  },
  {
    id: 'gal-4',
    title: 'WHO Good Pharmacy Practice (GPP) Audit Certification',
    category: 'Awards & Accreditations',
    date: 'November 2025',
    location: 'Central Quality Lab',
    imageUrl: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&auto=format&fit=crop&q=80',
    description: 'Achieved ISO 9001:2015 and WHO-GPP accreditation for pharmaceutical storage, temperature loggers, and computerized dispensing safety.'
  },
  {
    id: 'gal-5',
    title: 'Annual Blood Donation & Thalassemia Awareness Drive',
    category: 'CSR & Community',
    date: 'October 2025',
    location: 'KEM Hospital Blood Bank & Mediseba',
    imageUrl: 'https://images.unsplash.com/photo-1615461066841-6116e61058f4?w=800&auto=format&fit=crop&q=80',
    description: 'Mobilized 180+ voluntary pharmaceutical staff and neighborhood donors to support local pediatric hematology centers.'
  },
  {
    id: 'gal-6',
    title: 'Advanced Robotic Dispensing & Prescription Verification Counter',
    category: 'Flagship Stores',
    date: 'September 2025',
    location: 'Mediseba Terminal 01',
    imageUrl: 'https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=800&auto=format&fit=crop&q=80',
    description: 'High-speed automated barcode sorting reducing customer wait times from 12 minutes to under 90 seconds per prescription.'
  },
  {
    id: 'gal-7',
    title: 'Pediatric Immunization & 2°C–8°C Cold-Chain Storage Facility',
    category: 'Flagship Stores',
    date: 'August 2025',
    location: 'Worli Flagship Cleanroom, Mumbai',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80',
    description: 'Continuous calibrated telemetry monitoring for thermolabile biologicals, pediatric vaccines, and human insulin stocks.'
  },
  {
    id: 'gal-8',
    title: 'Free Cardiovascular & Hypertension Awareness Medical Camp',
    category: 'Medical Camps',
    date: 'July 2025',
    location: 'Dadar Community Hall, Mumbai',
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
    description: 'Screening 600+ local residents with automated blood pressure checks, lipid risk profiles, and dietary pharmacist counseling.'
  },
  {
    id: 'gal-9',
    title: 'Emergency Medical First-Aid Kit Distribution in Coastal Mumbai',
    category: 'CSR & Community',
    date: 'June 2025',
    location: 'Mahim Fisherman Colony',
    imageUrl: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800&auto=format&fit=crop&q=80',
    description: 'Donating 500+ weather-sealed emergency wound care and ORS electrolyte kits to vulnerable coastal working families.'
  }
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How do I upload my doctor’s prescription for Schedule H medicines?',
    answer: 'During checkout or via the Prescription Upload banner on the homepage, click "Upload Prescription" to attach a clear photo or PDF of your doctor’s physical or digital prescription. Our licensed on-duty pharmacists review and verify patient name, doctor RMP registration number, and dosage within 10 minutes before dispatch.',
    category: 'Orders & Prescriptions'
  },
  {
    id: 'faq-2',
    question: 'What is the delivery timeline for medicines and daily healthcare goods?',
    answer: 'We provide Express 2-Hour Delivery for emergency supplies and daily essentials within our 10 km service radius. For all other pin codes in the greater metropolitan area, orders placed before 4:00 PM are delivered the same evening; later orders arrive by next morning.',
    category: 'Delivery & Shipping'
  },
  {
    id: 'faq-3',
    question: 'How are temperature-sensitive items like Insulin and eye drops shipped?',
    answer: 'All refrigerated biologicals, vaccines, and insulin pens are packed in validated multi-layer thermal insulated boxes containing cold gel packs, maintaining temperatures between 2°C and 8°C from store shelf to your doorstep. Each delivery carries a live temp-indicator strip.',
    category: 'Storage & Safety'
  },
  {
    id: 'faq-4',
    question: 'What payment options do you support? Is Cash on Delivery (COD) available?',
    answer: 'Yes! We support Instant UPI (Google Pay, PhonePe, Paytm, BHIM), all major Credit/Debit Cards (Visa, Mastercard, RuPay), NetBanking, and Cash on Delivery (COD) up to ₹5,000. All online payments use bank-grade 256-bit SSL encryption.',
    category: 'Payments & Refunds'
  },
  {
    id: 'faq-5',
    question: 'What is your return policy for medicines and healthcare products?',
    answer: 'Unopened, tamper-evident daily goods and non-prescription OTC healthcare items can be returned within 7 days of delivery. Due to statutory safety regulations under the Drugs and Cosmetics Act 1940, opened pharmaceuticals, refrigerated cold-chain items, and baby formulas cannot be returned once handed over.',
    category: 'Payments & Refunds'
  },
  {
    id: 'faq-6',
    question: 'Are generic medicines as safe and effective as costly branded alternatives?',
    answer: 'Yes, 100%. Generics contain the exact same chemical active pharmaceutical ingredient (API), strength, dosage form, and route of administration as branded drugs, certified under strict DCGI bioequivalence standards. You can save up to 70% without compromising therapeutic safety.',
    category: 'Orders & Prescriptions'
  }
];

export const DEMO_SAVED_ADDRESSES: CustomerAddress[] = [
  {
    id: 'addr-1',
    type: 'Home',
    name: 'Aarav Mehta',
    phone: '+91 98200 44556',
    street: 'Flat 402, Sea Green Heights, Worli Sea Face',
    area: 'Worli',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400018',
    isDefault: true
  },
  {
    id: 'addr-2',
    type: 'Work',
    name: 'Aarav Mehta (Office Desk)',
    phone: '+91 98200 44556',
    street: 'Tower B, 12th Floor, One World Center, Lower Parel',
    area: 'Lower Parel',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400013',
    isDefault: false
  }
];
