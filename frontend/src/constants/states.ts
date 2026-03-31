export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  // Union Territories
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi (NCT)', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
] as const;

export type IndianState = typeof INDIAN_STATES[number];

export const MILITARY_CANTONMENTS = [
  'Pune Cantonment', 'Delhi Cantonment', 'Meerut Cantonment', 'Bangalore Cantonment',
  'Secunderabad Cantonment', 'Chennai Cantonment', 'Kolkata Cantonment',
  'Ambala Cantonment', 'Jalandhar Cantonment', 'Lucknow Cantonment',
  'Jaipur Cantonment', 'Jodhpur Cantonment', 'Hyderabad Cantonment',
  'Nashik Cantonment', 'Deolali Cantonment', 'Ahmedabad Cantonment'
] as const;

export const INDUSTRIES = [
  'Security & Protective Services', 'Hospitality & Hotels', 'Healthcare',
  'Logistics & Supply Chain', 'IT & Cyber Security', 'Construction & Real Estate',
  'Manufacturing', 'Government & PSU', 'Defence & Aerospace', 'Banking & Finance',
  'Education & Training', 'Aviation', 'Mining & Energy', 'Retail & E-Commerce',
  'NGO & Non-Profit', 'Consulting', 'Telecommunications', 'Transport & Automobiles',
] as const;

export const JOB_TYPES = [
  { value: 'FullTime', label: 'Full Time' },
  { value: 'PartTime', label: 'Part Time' },
  { value: 'Contract', label: 'Contract' },
  { value: 'Freelance', label: 'Freelance / Consulting' },
] as const;

export const SALARY_TYPES = [
  { value: 'Monthly', label: 'Per Month' },
  { value: 'Annual', label: 'Per Annum' },
  { value: 'Contract', label: 'Contract Value' },
] as const;

export const COMPANY_SIZES = [
  '1-50 employees', '51-200 employees', '201-500 employees',
  '501-1000 employees', '1001-5000 employees', '5000+ employees'
] as const;
