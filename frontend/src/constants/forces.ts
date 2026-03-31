export const FORCES = [
  { id: 'ARMY', name: 'Indian Army', short: 'Army', color: '#2D5016' },
  { id: 'NAVY', name: 'Indian Navy', short: 'Navy', color: '#1B2A4A' },
  { id: 'AIR_FORCE', name: 'Indian Air Force', short: 'IAF', color: '#1B4980' },
  { id: 'CRPF', name: 'Central Reserve Police Force', short: 'CRPF', color: '#8B0000' },
  { id: 'CISF', name: 'Central Industrial Security Force', short: 'CISF', color: '#4A4A8A' },
  { id: 'BSF', name: 'Border Security Force', short: 'BSF', color: '#556B2F' },
  { id: 'ITBP', name: 'Indo-Tibetan Border Police', short: 'ITBP', color: '#2F4F4F' },
  { id: 'SSB', name: 'Sashastra Seema Bal', short: 'SSB', color: '#8B4513' },
  { id: 'NSG', name: 'National Security Guard', short: 'NSG', color: '#1C1C1C' },
  { id: 'NDRF', name: 'National Disaster Response Force', short: 'NDRF', color: '#FF6600' },
  { id: 'RPF', name: 'Railway Protection Force', short: 'RPF', color: '#1a237e' },
  { id: 'COAST_GUARD', name: 'Indian Coast Guard', short: 'Coast Guard', color: '#006994' },
  { id: 'STATE_POLICE', name: 'State Police Forces', short: 'Police', color: '#4A4A4A' },
  { id: 'INTELLIGENCE_BUREAU', name: 'Intelligence Bureau', short: 'IB', color: '#2C2C54' },
  { id: 'RAW', name: 'Research & Analysis Wing (Support)', short: 'R&AW', color: '#2C2C54' },
  { id: 'ASSAM_RIFLES', name: 'Assam Rifles', short: 'AR', color: '#3D5A3E' },
  { id: 'CAPF', name: 'CAPF Umbrella Organisations', short: 'CAPF', color: '#5C4033' },
  { id: 'MES', name: 'Military Engineering Services', short: 'MES', color: '#795548' },
  { id: 'OTHER', name: 'Other Organisation', short: 'Other', color: '#9E9E9E' },
] as const;

export type ForceId = typeof FORCES[number]['id'];

export const FORCE_MAP = Object.fromEntries(FORCES.map(f => [f.id, f])) as Record<ForceId, typeof FORCES[number]>;

// Army Rank Structure
export const ARMY_RANKS = {
  officer: [
    'Field Marshal', 'General', 'Lieutenant General', 'Major General',
    'Brigadier', 'Colonel', 'Lieutenant Colonel', 'Major', 'Captain', 'Lieutenant'
  ],
  jco: ['Subedar Major', 'Subedar', 'Naib Subedar'],
  or: [
    'Havildar Major', 'Havildar', 'Naik', 'Lance Naik', 'Sepoy',
    'Rifleman', 'Gunner', 'Trooper', 'Sapper', 'Signalman'
  ]
};

// Navy Rank Structure
export const NAVY_RANKS = {
  officer: [
    'Admiral of the Fleet', 'Admiral', 'Vice Admiral', 'Rear Admiral',
    'Commodore', 'Captain', 'Commander', 'Lieutenant Commander',
    'Lieutenant', 'Sub Lieutenant'
  ],
  jco: ['Master Chief Petty Officer', 'Chief Petty Officer'],
  or: ['Petty Officer', 'Leading Seaman', 'Seaman I', 'Seaman II']
};

// IAF Rank Structure
export const IAF_RANKS = {
  officer: [
    'Marshal of the Air Force', 'Air Chief Marshal', 'Air Marshal',
    'Air Vice Marshal', 'Air Commodore', 'Group Captain', 'Wing Commander',
    'Squadron Leader', 'Flight Lieutenant', 'Flying Officer', 'Pilot Officer'
  ],
  jco: ['Master Warrant Officer', 'Warrant Officer', 'Junior Warrant Officer'],
  or: ['Sergeant', 'Corporal', 'Leading Aircraftman', 'Aircraftman']
};

// CRPF/Paramilitary common ranks
export const PARAMILITARY_RANKS = {
  officer: [
    'Director General', 'Special Director General', 'Additional Director General',
    'Inspector General', 'Deputy Inspector General', 'Commandant',
    'Deputy Commandant', 'Assistant Commandant', 'Inspector'
  ],
  jco: ['Sub Inspector', 'Assistant Sub Inspector'],
  or: ['Head Constable', 'Constable']
};

export function getRankBadgeClass(rankCategory: string): string {
  switch (rankCategory) {
    case 'Officer': return 'rank-badge-officer';
    case 'JCO': return 'rank-badge-jco';
    case 'OR': return 'rank-badge-or';
    default: return 'rank-badge-or';
  }
}

export function getRankCategoryLabel(rankCategory: string): string {
  switch (rankCategory) {
    case 'Officer': return 'Commissioned Officer';
    case 'JCO': return 'Junior Commissioned Officer';
    case 'OR': return 'Other Rank / NCO';
    default: return rankCategory;
  }
}
