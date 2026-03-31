export const SKILL_CATEGORIES = [
  {
    id: 'COMBAT_SECURITY',
    name: 'Combat & Security',
    icon: 'Shield',
    color: '#2D5016',
    description: 'Close protection, VIP security, facility management, perimeter security',
    skills: [
      'Close Protection / VIP Security', 'Facility Security Management', 'Anti-Drone Operations',
      'Crowd Control', 'Perimeter Security', 'Access Control', 'CCTV Management',
      'Physical Security Survey', 'Armed Guard Operations', 'Fire Safety', 'Emergency Response'
    ]
  },
  {
    id: 'LOGISTICS_SUPPLY_CHAIN',
    name: 'Logistics & Supply Chain',
    icon: 'Package',
    color: '#C8860A',
    description: 'Fleet management, stores, procurement, inventory, ammunition logistics',
    skills: [
      'Fleet Management', 'Stores Management', 'Procurement', 'Inventory Control',
      'Supply Chain Operations', 'Warehouse Management', 'Ammunition/Materials Logistics',
      'Customs & Freight', 'Last-Mile Delivery', 'Cold Chain Logistics'
    ]
  },
  {
    id: 'MEDICAL_PARAMEDIC',
    name: 'Medical & Paramedic',
    icon: 'HeartPulse',
    color: '#DC2626',
    description: 'Military nursing, combat medics, pharmacy, field hospital management',
    skills: [
      'Military Nursing', 'Combat First Aid', 'Pharmacy Technician', 'Field Hospital Management',
      'Paramedical Care', 'Blood Bank Operations', 'Health Administration', 'Triage',
      'Wound Management', 'Emergency Medical Services', 'Medical Supply Chain'
    ]
  },
  {
    id: 'CULINARY',
    name: 'Culinary & Catering',
    icon: 'ChefHat',
    color: '#EA580C',
    description: 'Large-scale institutional catering, bulk cooking, mess management',
    skills: [
      'Bulk Institutional Cooking', 'Mess Management', 'Menu Planning',
      'Dietary Management', 'Kitchen Hygiene & HACCP', 'Indian Cuisine',
      'Continental Cuisine', 'Bakery & Confectionery', 'Catering Administration',
      'Food Procurement', 'Team Management'
    ]
  },
  {
    id: 'DRIVERS_TRANSPORT',
    name: 'Drivers & Transport',
    icon: 'Truck',
    color: '#7C3AED',
    description: 'Heavy vehicle operators, convoy commanders, VIP chauffeurs',
    skills: [
      'Heavy Motor Vehicle (HMV)', 'Light Motor Vehicle (LMV)', 'VIP Chauffeur',
      'Convoy Command', 'Specialised Vehicle Operations', 'Defensive Driving',
      'Route Planning', 'Vehicle Maintenance', 'Hazardous Goods Transport',
      'Night Driving Operations', 'Logistics Coordination'
    ]
  },
  {
    id: 'ENGINEERING_TECHNICAL',
    name: 'Engineering & Technical',
    icon: 'Wrench',
    color: '#0891B2',
    description: 'Signals, electronics, electrical, weapons tech, mechanical vehicle maintenance',
    skills: [
      'Telecom/Signals Engineering', 'Electronics Maintenance', 'Electrical Systems',
      'Weapons & Armament Technical', 'Mechanical Vehicle Maintenance (EME)',
      'Industrial Equipment Maintenance', 'HVAC Systems', 'Power Generation',
      'Technical Documentation', 'Quality Control', 'NDT Inspection'
    ]
  },
  {
    id: 'ADMINISTRATION',
    name: 'Administration & HR',
    icon: 'Briefcase',
    color: '#0D9488',
    description: 'HR, payroll, pension management, office administration, legal assistance',
    skills: [
      'HR Management', 'Payroll & Pension Administration', 'Office Administration',
      'Legal Assistance', 'File & Records Management', 'Public Relations',
      'Liaison & Coordination', 'Event Management', 'Protocol Management',
      'Defence Accounts', 'Government Procedures'
    ]
  },
  {
    id: 'IT_CYBER',
    name: 'IT & Cyber Security',
    icon: 'Monitor',
    color: '#2563EB',
    description: 'Military signals corps, cyber security, network operations',
    skills: [
      'Cyber Security', 'Network Operations', 'IT Infrastructure Management',
      'SIEM/SOC Operations', 'Ethical Hacking', 'Digital Forensics',
      'System Administration', 'Database Administration', 'Cloud Computing',
      'Military Communications', 'Encryption & Information Security'
    ]
  },
  {
    id: 'TRAINING_EDUCATION',
    name: 'Training & Education',
    icon: 'GraduationCap',
    color: '#9333EA',
    description: 'PTI, shooting instructors, leadership trainers, classroom instructors',
    skills: [
      'Physical Training Instruction', 'Shooting & Firearms Training', 'Leadership Development',
      'Classroom Instruction', 'Curriculum Development', 'Unarmed Combat Training',
      'Drill & Discipline', 'Motivational Speaking', 'Training Needs Assessment',
      'E-Learning Development', 'Yoga & Wellness Instruction'
    ]
  },
  {
    id: 'INTELLIGENCE_ANALYSIS',
    name: 'Intelligence & Analysis',
    icon: 'Search',
    color: '#1B2A4A',
    description: 'Risk assessment, corporate due diligence, threat analysis',
    skills: [
      'Intelligence Analysis', 'Risk Assessment', 'Corporate Due Diligence',
      'Threat Analysis', 'Background Verification', 'Open Source Intelligence (OSINT)',
      'Counter-Intelligence', 'Security Consulting', 'Investigations',
      'Fraud Detection', 'Competitive Intelligence'
    ]
  },
  {
    id: 'DISASTER_MANAGEMENT',
    name: 'Disaster Management',
    icon: 'AlertTriangle',
    color: '#D97706',
    description: 'NDRF/fire service veterans, industrial safety, EHS, rescue team leads',
    skills: [
      'Disaster Response Operations', 'Search & Rescue', 'Industrial Safety (EHS)',
      'Fire Safety Management', 'Chemical Hazard Management', 'Flood Response',
      'Earthquake Response', 'Safety Audit', 'Emergency Planning',
      'Crisis Communication', 'OHSAS/ISO 45001'
    ]
  },
  {
    id: 'AVIATION_SUPPORT',
    name: 'Aviation Support',
    icon: 'Plane',
    color: '#0369A1',
    description: 'Air Force ground crew, ATC assistants, aerodrome security',
    skills: [
      'Aircraft Ground Handling', 'Aerodrome Security', 'Air Traffic Control Assistance',
      'Aviation Safety', 'Aircraft Refuelling', 'Ground Equipment Operations',
      'Aviation Meteorology', 'Airport Operations', 'Cargo Handling',
      'Aircraft Maintenance Support', 'Flight Dispatch Assistance'
    ]
  },
  {
    id: 'CONSTRUCTION_ENGINEERING',
    name: 'Construction & Engineering',
    icon: 'HardHat',
    color: '#78350F',
    description: 'Pioneer Corps, MES veterans — civil, mechanical, project management',
    skills: [
      'Civil Engineering', 'Structural Engineering', 'Project Management',
      'Site Supervision', 'Quality Assurance', 'BOQ Preparation',
      'CAD Drafting', 'Quantity Surveying', 'Bridge Construction',
      'Road & Infrastructure', 'Military Construction Operations'
    ]
  },
] as const;

export type SkillCategoryId = typeof SKILL_CATEGORIES[number]['id'];

export const SKILL_CATEGORY_MAP = Object.fromEntries(
  SKILL_CATEGORIES.map(c => [c.id, c])
) as Record<SkillCategoryId, typeof SKILL_CATEGORIES[number]>;

export const PROFICIENCY_LEVELS = ['Basic', 'Intermediate', 'Advanced', 'Expert'] as const;
export type ProficiencyLevel = typeof PROFICIENCY_LEVELS[number];

export const PROFICIENCY_COLORS: Record<ProficiencyLevel, string> = {
  Basic: 'bg-slate-100 text-slate-700',
  Intermediate: 'bg-blue-100 text-blue-700',
  Advanced: 'bg-green-100 text-green-700',
  Expert: 'bg-saffron-50 text-saffron-700',
};
