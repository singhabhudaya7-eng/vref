// ─── API Base Types ───────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ─── Enums ────────────────────────────────────────────────────────────────────

export type UserRole = 'VETERAN' | 'EMPLOYER' | 'BOARD_MEMBER' | 'ADMIN';
export type Organisation = 'ARMY' | 'NAVY' | 'AIR_FORCE' | 'CRPF' | 'CISF' | 'BSF' | 'ITBP' | 'SSB' | 'NSG' | 'NDRF' | 'RPF' | 'COAST_GUARD' | 'STATE_POLICE' | 'INTELLIGENCE_BUREAU' | 'RAW' | 'ASSAM_RIFLES' | 'CAPF' | 'MES' | 'OTHER';
export type RankCategory = 'Officer' | 'JCO' | 'OR';
export type SkillCategory = 'COMBAT_SECURITY' | 'LOGISTICS_SUPPLY_CHAIN' | 'MEDICAL_PARAMEDIC' | 'CULINARY' | 'DRIVERS_TRANSPORT' | 'ENGINEERING_TECHNICAL' | 'ADMINISTRATION' | 'IT_CYBER' | 'TRAINING_EDUCATION' | 'INTELLIGENCE_ANALYSIS' | 'DISASTER_MANAGEMENT' | 'AVIATION_SUPPORT' | 'CONSTRUCTION_ENGINEERING' | 'OTHER';
export type ProficiencyLevel = 'Basic' | 'Intermediate' | 'Advanced' | 'Expert';
export type JobType = 'FullTime' | 'PartTime' | 'Contract' | 'Freelance';
export type SalaryType = 'Monthly' | 'Annual' | 'Contract';
export type ApplicationStatus = 'Applied' | 'Reviewed' | 'Shortlisted' | 'Interview' | 'Offered' | 'Rejected' | 'Withdrawn';
export type BoardRole = 'Patron' | 'Chairman' | 'Trustee' | 'Advisor' | 'WelfareOfficer';
export type ConnectionStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Blocked';
export type PostType = 'Update' | 'Achievement' | 'Opportunity' | 'Story' | 'Announcement';
export type PostVisibility = 'Public' | 'VeteransOnly' | 'Connections';

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  veteranProfile?: VeteranProfile;
  employerProfile?: EmployerProfile;
  boardMember?: BoardMember;
}

// ─── Veteran ──────────────────────────────────────────────────────────────────

export interface VeteranProfile {
  id: string;
  userId: string;
  serviceNumber?: string;
  fullName: string;
  rank: string;
  rankCategory: RankCategory;
  organisation: Organisation;
  dateOfRetirement?: string;
  yearsOfService?: number;
  district?: string;
  state?: string;
  profilePhotoUrl?: string;
  coverPhotoUrl?: string;
  bio?: string;
  linkedinUrl?: string;
  isProfileComplete: boolean;
  isVerifiedByBoard: boolean;
  profileViews: number;
  openToWork: boolean;
  availableFrom?: string;
  expectedSalaryMin?: number;
  expectedSalaryMax?: number;
  currentCity?: string;
  age?: number;
  createdAt: string;
  user?: User;
  serviceRecords?: VeteranServiceRecord[];
  skills?: VeteranSkill[];
  awards?: VeteranAward[];
  documents?: VeteranDocument[];
  education?: VeteranEducation[];
  courses?: VeteranCourse[];
  preferences?: VeteranPreference;
  endorsements?: BoardEndorsement[];
}

export interface VeteranServiceRecord {
  id: string;
  veteranId: string;
  organisation: Organisation;
  unit?: string;
  postingLocation?: string;
  fromDate: string;
  toDate?: string;
  roleTitle: string;
  highlights?: string;
}

export interface VeteranSkill {
  id: string;
  veteranId: string;
  skillName: string;
  skillCategory: SkillCategory;
  proficiencyLevel: ProficiencyLevel;
  yearsExp?: number;
  isVerified: boolean;
}

export interface VeteranAward {
  id: string;
  veteranId: string;
  awardName: string;
  awardedBy?: string;
  year?: number;
  description?: string;
  documentUrl?: string;
}

export interface VeteranDocument {
  id: string;
  veteranId: string;
  docType: string;
  docUrl: string;
  fileName?: string;
  verifiedAt?: string;
  uploadedAt: string;
}

export interface VeteranEducation {
  id: string;
  veteranId: string;
  degree: string;
  institution: string;
  fieldOfStudy?: string;
  fromYear?: number;
  toYear?: number;
}

export interface VeteranCourse {
  id: string;
  veteranId: string;
  courseName: string;
  institution?: string;
  completedYear?: number;
  certificateUrl?: string;
}

export interface VeteranPreference {
  id: string;
  veteranId: string;
  preferredJobTypes: string[];
  preferredLocations: string[];
  preferredSectors: string[];
  willingToRelocate: boolean;
  willingForNightShift: boolean;
  willingForField: boolean;
}

// ─── Employer ─────────────────────────────────────────────────────────────────

export interface EmployerProfile {
  id: string;
  userId: string;
  companyName: string;
  industry?: string;
  companySize?: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  isVerified: boolean;
  contactPersonName?: string;
  contactPersonDesignation?: string;
  city?: string;
  state?: string;
  badges?: EmployerBadge[];
}

export interface EmployerBadge {
  id: string;
  badgeType: string;
  awardedAt: string;
}

// ─── Jobs ─────────────────────────────────────────────────────────────────────

export interface JobListing {
  id: string;
  employerId: string;
  title: string;
  description: string;
  requirements?: string;
  skillsRequired: string[];
  jobCategory?: SkillCategory;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryType: SalaryType;
  jobType: JobType;
  preferredOrganisations: string[];
  preferredRankCategories: string[];
  minYearsService?: number;
  maxAgeYears?: number;
  isActive: boolean;
  isFeatured: boolean;
  isApproved: boolean;
  expiresAt?: string;
  viewCount: number;
  applicationCount: number;
  postedAt: string;
  employer?: EmployerProfile;
}

export interface JobApplication {
  id: string;
  jobId: string;
  veteranId: string;
  coverLetter?: string;
  resumeUrl?: string;
  status: ApplicationStatus;
  appliedAt: string;
  lastStatusUpdate: string;
  employerNotes?: string;
  interviewDate?: string;
  job?: JobListing;
  veteran?: VeteranProfile;
}

// ─── Board Members ────────────────────────────────────────────────────────────

export interface BoardMember {
  id: string;
  name: string;
  designation: string;
  formerRank?: string;
  formerOrganisation?: Organisation;
  retirementYear?: number;
  photoUrl?: string;
  bio?: string;
  linkedinUrl?: string;
  isActive: boolean;
  boardRole: BoardRole;
  organisationRepresented?: string;
  isPublic: boolean;
  displayOrder: number;
  quote?: string;
  endorsements?: BoardEndorsement[];
}

export interface BoardEndorsement {
  id: string;
  boardMemberId: string;
  veteranId: string;
  endorsedSkills: string[];
  note?: string;
  endorsedAt: string;
  boardMember?: BoardMember;
}

// ─── Welfare Organisations ────────────────────────────────────────────────────

export interface WelfareOrganisation {
  id: string;
  name: string;
  type: string;
  parentOrganisation?: string;
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  logoUrl?: string;
  description?: string;
  isPartner: boolean;
  partnerSince?: string;
  veteranCountApprox?: number;
  contacts?: OrganisationContact[];
}

export interface OrganisationContact {
  id: string;
  name: string;
  designation?: string;
  email?: string;
  phone?: string;
  isPrimary: boolean;
}

// ─── Networking ───────────────────────────────────────────────────────────────

export interface Connection {
  id: string;
  requesterId: string;
  receiverId: string;
  status: ConnectionStatus;
  requestedAt: string;
  acceptedAt?: string;
  requester?: User;
  receiver?: User;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  threadId: string;
  content: string;
  isRead: boolean;
  sentAt: string;
}

export interface ConversationThread {
  id: string;
  participant1Id: string;
  participant2Id: string;
  lastMessageAt: string;
  lastMessageSnippet?: string;
  unreadCount1: number;
  unreadCount2: number;
  participant1?: User;
  participant2?: User;
  messages?: Message[];
}

// ─── Community ────────────────────────────────────────────────────────────────

export interface Post {
  id: string;
  authorId: string;
  content: string;
  mediaUrls: string[];
  postType: PostType;
  visibility: PostVisibility;
  likesCount: number;
  commentsCount: number;
  isApproved: boolean;
  createdAt: string;
  author?: User;
  comments?: PostComment[];
  isLiked?: boolean;
}

export interface PostComment {
  id: string;
  postId: string;
  userId: string;
  content: string;
  parentCommentId?: string;
  createdAt: string;
  user?: User;
}

export interface SuccessStory {
  id: string;
  veteranId: string;
  headline: string;
  story: string;
  companyPlacedAt?: string;
  roleTitle?: string;
  salaryRange?: string;
  photoUrl?: string;
  isApproved: boolean;
  publishedAt?: string;
  veteran?: VeteranProfile;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export interface PlatformStats {
  totalVeterans: number;
  totalEmployers: number;
  totalJobsActive: number;
  totalApplications: number;
  totalPlacements: number;
  totalBoardMembers: number;
  newVeteransThisMonth: number;
  newApplicationsThisWeek: number;
}
