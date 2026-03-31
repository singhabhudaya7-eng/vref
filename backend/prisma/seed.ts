import {
  PrismaClient,
  UserRole,
  Organisation,
  RankCategory,
  SkillCategory,
  ProficiencyLevel,
  JobType,
  SalaryType,
  BoardRole,
  WelfareOrgType,
  DocType,
  PostType,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const BCRYPT_ROUNDS = 12;

async function hashPassword(pw: string) {
  return bcrypt.hash(pw, BCRYPT_ROUNDS);
}

async function main() {
  console.log('Starting VREF seed...');

  // ─── ADMIN USER ───────────────────────────────────────────────────────────
  console.log('Creating admin user...');
  const adminHash = await hashPassword('Admin@VREF2024!');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@vref.in' },
    update: {},
    create: {
      email: 'admin@vref.in',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      isVerified: true,
      isActive: true,
    },
  });
  console.log('Admin created:', admin.email);

  // ─── BOARD MEMBERS ────────────────────────────────────────────────────────
  console.log('Creating board members...');

  const boardMembersData = [
    {
      name: 'Lt Gen Rajendra Singh (Retd)',
      designation: 'Patron, VREF',
      formerRank: 'Lieutenant General',
      formerOrganisation: Organisation.ARMY,
      retirementYear: 2012,
      boardRole: BoardRole.Patron,
      displayOrder: 1,
      organisationRepresented: 'Indian Army (Western Command)',
      quote:
        'Every veteran carries within them the discipline, courage and integrity that any employer would be fortunate to have. VREF exists to bridge that gap with dignity.',
      bio: `Lieutenant General Rajendra Singh (Retd) served the Indian Army with distinction for over 37 years, rising to command the Western Army Command. A veteran of the 1971 war and multiple counter-insurgency operations along the Line of Control, he was awarded the Param Vishisht Seva Medal (PVSM) and Ati Vishisht Seva Medal (AVSM) for his outstanding service. Post retirement, he has dedicated himself to veteran welfare, serving on the advisory boards of multiple defence welfare organisations. He holds a Master's degree in Strategic Studies from the Defence Services Staff College, Wellington, and a Post-Graduate Diploma in Public Administration from IGNOU. As Patron of VREF, he brings strategic vision and deep institutional knowledge to guide the foundation's mission of ensuring every veteran finds honourable civilian employment.`,
    },
    {
      name: 'DIG Suresh Kumar Sharma (Retd)',
      designation: 'Chairman, VREF',
      formerRank: 'Deputy Inspector General',
      formerOrganisation: Organisation.CRPF,
      retirementYear: 2016,
      boardRole: BoardRole.Chairman,
      displayOrder: 2,
      organisationRepresented: 'Central Reserve Police Force',
      quote:
        'The CRPF and paramilitary fraternity represents millions of veterans whose contributions to internal security are often unsung. VREF gives them a platform they rightly deserve.',
      bio: `DIG Suresh Kumar Sharma (Retd) served in the Central Reserve Police Force (CRPF) for 32 years, participating in anti-Naxal operations in Chhattisgarh, counter-terrorism duties in Jammu & Kashmir, and election duty across India. He was awarded the Police Medal for Gallantry (PMG) and the President's Police Medal for Meritorious Service. As DIG, he commanded a sector of over 8,000 personnel. After retirement, he obtained an MBA from XLRI Jamshedpur and has been actively involved in industry-veteran interface programmes. He serves as the elected Chairman of VREF, bringing operational discipline, governance experience, and a deep understanding of paramilitary veterans' unique challenges and capabilities to civilian employment.`,
    },
    {
      name: 'Air Commodore Vikram Nair (Retd)',
      designation: 'Trustee & Technology Advisor, VREF',
      formerRank: 'Air Commodore',
      formerOrganisation: Organisation.AIR_FORCE,
      retirementYear: 2019,
      boardRole: BoardRole.Trustee,
      displayOrder: 3,
      organisationRepresented: 'Indian Air Force',
      quote:
        'The IAF trains personnel to manage complex systems under extreme pressure — exactly the skills industries crave. We at VREF work to make that value visible.',
      bio: `Air Commodore Vikram Nair (Retd) is an IAF veteran with 34 years of distinguished service in aviation operations, maintenance management, and systems engineering. He commanded an Air Force Station and served as Director of Airworthiness at Air HQ. A graduate of the National Defence Academy and the Defence Services Staff College, he holds a B.Tech in Aeronautical Engineering and an M.Tech in Systems Engineering from IIT Bombay. Post-retirement, he has worked as an aviation safety consultant and is a guest faculty at IIMB. As Trustee of VREF, he leads the technology transformation initiatives and the IT sector placement programme, leveraging his network in the aerospace and IT industries to create pathways for technically skilled veterans.`,
    },
    {
      name: 'IG P.K. Mehta (Retd)',
      designation: 'Advisor (Legal & Policy), VREF',
      formerRank: 'Inspector General',
      formerOrganisation: Organisation.BSF,
      retirementYear: 2014,
      boardRole: BoardRole.Advisor,
      displayOrder: 4,
      organisationRepresented: 'Border Security Force',
      quote:
        'Veterans are not a charity case — they are a trained, disciplined national asset. Our task is to match them with employers who recognise their true worth.',
      bio: `IG P.K. Mehta (Retd) served the Border Security Force for 30 years, with extensive postings on the Indo-Pakistan and Indo-Bangladesh borders. He held key roles in intelligence, operations, and administration, culminating in his tenure as IG (Training) at the BSF Academy, Tekanpur. He holds an LLB from Delhi University and an MA in Public Policy from Jawaharlal Nehru University. After retirement, he was empanelled as a legal advisor to the Ministry of Home Affairs and has authored extensively on veteran rights and resettlement policy. As VREF's Legal and Policy Advisor, he champions legislative reforms for veteran employment and ensures the foundation operates at the highest standards of governance and compliance.`,
    },
    {
      name: 'Brig Anita Chauhan (Retd)',
      designation: 'Welfare Officer & Women Veterans Lead, VREF',
      formerRank: 'Brigadier',
      formerOrganisation: Organisation.ARMY,
      retirementYear: 2021,
      boardRole: BoardRole.WelfareOfficer,
      displayOrder: 5,
      organisationRepresented: 'Army Medical Corps',
      quote:
        'Women veterans have broken every glass ceiling in uniform. At VREF, we ensure they break every ceiling in civilian life too.',
      bio: `Brigadier Anita Chauhan (Retd) is a pioneering officer of the Army Medical Corps who served 28 years as a specialist physician and senior military administrator. She was among the first women officers to command a military hospital and served as Commandant of a Command Military Hospital. She holds an MBBS from the Armed Forces Medical College (AFMC) Pune, an MD in Internal Medicine, and a Diploma in Hospital Administration. A recipient of the Vishisht Seva Medal (VSM), she championed women's health and welfare throughout her career. Post-retirement, she has been a tireless advocate for women veterans and military spouses. As VREF's Welfare Officer, she spearheads outreach to women veterans, ensures sensitivity in placement processes, and heads the VREF-supported medical professional re-integration programme.`,
    },
  ];

  const createdBoardMembers: string[] = [];
  for (const bm of boardMembersData) {
    const member = await prisma.boardMember.upsert({
      where: { id: bm.name.replace(/\s/g, '_').toLowerCase().substring(0, 30) },
      update: {},
      create: {
        id: bm.name.replace(/\s/g, '_').toLowerCase().substring(0, 30),
        name: bm.name,
        designation: bm.designation,
        formerRank: bm.formerRank,
        formerOrganisation: bm.formerOrganisation,
        retirementYear: bm.retirementYear,
        boardRole: bm.boardRole,
        displayOrder: bm.displayOrder,
        organisationRepresented: bm.organisationRepresented,
        quote: bm.quote,
        bio: bm.bio,
        isActive: true,
        isPublic: true,
      },
    });
    createdBoardMembers.push(member.id);
  }
  console.log(`Created ${createdBoardMembers.length} board members`);

  // ─── WELFARE ORGANISATIONS ────────────────────────────────────────────────
  console.log('Creating welfare organisations...');

  const orgsData = [
    {
      name: 'Army Wives Welfare Association (AWWA)',
      type: WelfareOrgType.WelfareBoard,
      parentOrganisation: 'Indian Army',
      contactEmail: 'hq@awwa.org.in',
      contactPhone: '011-23094000',
      website: 'https://awwa.org.in',
      description:
        'AWWA is the premier welfare organisation of the Indian Army serving army wives, widows, and families of serving and retired army personnel. Founded in 1966, AWWA runs hospitals, schools, skill development centres, and vocational training institutes across India. It provides resettlement assistance to retiring soldiers and supports war widows through educational grants and employment placements.',
      isPartner: true,
      partnerSince: new Date('2023-01-15'),
      veteranCountApprox: 550000,
      dataShareAgreement: true,
      contacts: [
        { name: 'Mrs. Sunita Chauhan', designation: 'National Secretary', email: 'secretary@awwa.org.in', isPrimary: true },
      ],
    },
    {
      name: 'CRPF Welfare Board',
      type: WelfareOrgType.WelfareBoard,
      parentOrganisation: 'Central Reserve Police Force',
      contactEmail: 'welfare@crpf.gov.in',
      contactPhone: '011-26190505',
      website: 'https://crpf.gov.in/welfare',
      description:
        'The CRPF Welfare Board manages the welfare activities of serving and retired CRPF personnel and their families. It operates cooperative stores, subsidised canteens, and runs the Aasra Scheme providing housing assistance. The board also manages educational scholarships for children of CRPF martyrs and offers resettlement training through its vocational training centres across the country.',
      isPartner: true,
      partnerSince: new Date('2023-03-10'),
      veteranCountApprox: 320000,
      dataShareAgreement: false,
      contacts: [
        { name: 'Sh. Ramesh Tiwari', designation: 'Additional DG (Welfare)', email: 'adgwelfare@crpf.gov.in', isPrimary: true },
      ],
    },
    {
      name: 'CISF Welfare',
      type: WelfareOrgType.WelfareBoard,
      parentOrganisation: 'Central Industrial Security Force',
      contactEmail: 'welfare@cisf.gov.in',
      contactPhone: '011-24368220',
      website: 'https://cisf.gov.in',
      description:
        'CISF Welfare manages resettlement and welfare of Central Industrial Security Force personnel. CISF guards critical infrastructure including airports, nuclear plants, and government buildings. The welfare division runs job assistance schemes for retiring personnel, particularly in the private security and facility management sectors where CISF training is directly applicable.',
      isPartner: true,
      partnerSince: new Date('2023-06-01'),
      veteranCountApprox: 180000,
      dataShareAgreement: false,
      contacts: [
        { name: 'Ms. Priti Saxena', designation: 'DIG (Welfare)', email: 'digwelfare@cisf.gov.in', isPrimary: true },
      ],
    },
    {
      name: 'BSF Sainik Board',
      type: WelfareOrgType.WelfareBoard,
      parentOrganisation: 'Border Security Force',
      contactEmail: 'sainikboard@bsf.gov.in',
      contactPhone: '011-26192520',
      website: 'https://bsf.gov.in',
      description:
        'BSF Sainik Board coordinates resettlement, welfare, and rehabilitation of retired Border Security Force personnel. The board maintains liaison with district Sainik Welfare Offices and state governments to facilitate employment opportunities. BSF veterans, with their experience in border management, surveillance, and harsh terrain operations, are increasingly sought after by logistics, hospitality, and private security sectors.',
      isPartner: false,
      veteranCountApprox: 260000,
      dataShareAgreement: false,
      contacts: [
        { name: 'Sh. K.P. Verma', designation: 'DC (Welfare & Resettlement)', isPrimary: true },
      ],
    },
    {
      name: 'Air Force Association',
      type: WelfareOrgType.WelfareBoard,
      parentOrganisation: 'Indian Air Force',
      contactEmail: 'hqafa@airforceassociation.in',
      contactPhone: '011-23012609',
      website: 'https://airforceassociation.in',
      description:
        'The Air Force Association is the premier representative body for serving and retired Indian Air Force personnel. It advocates for IAF veterans in policy forums, provides financial assistance to needy veterans and their families, and runs the highly regarded Air Force Bal Bharati School system. The AFA actively works with the aviation and IT sectors to place technically skilled IAF veterans in civilian roles commensurate with their expertise.',
      isPartner: true,
      partnerSince: new Date('2024-01-01'),
      veteranCountApprox: 130000,
      dataShareAgreement: true,
      contacts: [
        { name: 'Wg Cdr (Retd) Arun Bakshi', designation: 'Secretary General', email: 'sg@airforceassociation.in', isPrimary: true },
      ],
    },
    {
      name: 'Ex-Servicemen Welfare Department (MoD)',
      type: WelfareOrgType.Government,
      parentOrganisation: 'Ministry of Defence, Government of India',
      contactEmail: 'dov@mod.gov.in',
      contactPhone: '011-23014813',
      website: 'https://desw.gov.in',
      description:
        'The Department of Ex-Servicemen Welfare (DESW) under the Ministry of Defence is the nodal government department for policy formulation, implementation, and coordination of all welfare and resettlement measures for Indian ex-servicemen and their dependants. DESW oversees the Resettlement Training Programmes, the Zila Sainik Welfare Offices network, and pension disbursement through PCDA (Pensions). It is the apex government body with which VREF coordinates for policy alignment.',
      isPartner: true,
      partnerSince: new Date('2022-11-01'),
      veteranCountApprox: 3000000,
      dataShareAgreement: false,
      contacts: [
        { name: 'Sh. Manoj Sinha IAS', designation: 'Joint Secretary (ESW)', email: 'jsesw@mod.gov.in', isPrimary: true },
      ],
    },
    {
      name: 'Kendriya Sainik Board',
      type: WelfareOrgType.Government,
      parentOrganisation: 'Ministry of Defence, Government of India',
      contactEmail: 'ksb@ksb.gov.in',
      contactPhone: '011-26196419',
      website: 'https://ksb.gov.in',
      description:
        'Kendriya Sainik Board (KSB) is a statutory body under the Ministry of Defence that oversees resettlement and welfare of ex-servicemen and war widows across India. KSB administers the Prime Minister\'s Scholarship Scheme, the Armed Forces Flag Day Fund, and the Dependent Employment Assistance Scheme. It maintains a database of ex-servicemen through its network of Zila Sainik Boards and Rajya Sainik Boards across all states and UTs. KSB\'s partnership with VREF enables data-driven job matching for eligible ex-servicemen.',
      isPartner: true,
      partnerSince: new Date('2023-08-15'),
      veteranCountApprox: 2500000,
      dataShareAgreement: true,
      contacts: [
        { name: 'Sh. V.K. Singh IAS', designation: 'Secretary, KSB', email: 'secksb@ksb.gov.in', isPrimary: true },
        { name: 'Col (Retd) Deepak Sharma', designation: 'Deputy Secretary (Resettlement)', isPrimary: false },
      ],
    },
    {
      name: 'Veer Nari Foundation',
      type: WelfareOrgType.NGO,
      parentOrganisation: null,
      contactEmail: 'contact@veernari.org',
      contactPhone: '09810567890',
      website: 'https://veernari.org',
      description:
        'Veer Nari Foundation is a registered NGO (Delhi) dedicated to the welfare of war widows, martyrs\' families, and women veterans of the Indian Armed Forces and Central Armed Police Forces. Founded in 2008, it runs skill development camps, educational scholarships, legal aid clinics, and psychological support programmes for women who have lost their serving husband or retired from service themselves. The foundation has supported over 12,000 families across 22 states. VREF collaborates with Veer Nari to specifically target employment assistance for women veterans and dependants of martyrs who are seeking civilian employment.',
      isPartner: true,
      partnerSince: new Date('2023-04-26'),
      veteranCountApprox: 12000,
      dataShareAgreement: false,
      contacts: [
        { name: 'Mrs. Kavita Yadav', designation: 'Founder & Executive Director', email: 'kavita@veernari.org', isPrimary: true },
        { name: 'Ms. Priyanka Rawat', designation: 'Programme Manager', email: 'programmes@veernari.org', isPrimary: false },
      ],
    },
  ];

  for (const org of orgsData) {
    const contacts = org.contacts;
    const { contacts: _c, ...orgData } = org;
    const created = await prisma.welfareOrganisation.create({
      data: {
        ...orgData,
        contacts: {
          create: contacts,
        },
      },
    });
    console.log('Org created:', created.name);
  }

  // ─── EMPLOYER USERS + PROFILES ────────────────────────────────────────────
  console.log('Creating employer profiles...');

  const employerPassword = await hashPassword('Employer@123!');

  const employersData = [
    {
      email: 'hr@theleela.com',
      companyName: 'The Leela Palaces, Hotels and Resorts',
      industry: 'Hospitality & Tourism',
      companySize: '5000-10000',
      website: 'https://theleela.com',
      description:
        'The Leela Palaces, Hotels and Resorts is one of India\'s finest luxury hotel chains with properties across Delhi, Mumbai, Bengaluru, Chennai, Goa, Jaipur, Udaipur, and Kovalam. Committed to "The Art of Indian Hospitality", The Leela is known for its impeccable service standards and has long recognised that retired defence and paramilitary personnel bring unmatched discipline, respect for hierarchy, and operational excellence to hospitality roles.',
      contactPersonName: 'Ms. Aruna Krishnaswamy',
      contactPersonDesignation: 'Head of Human Resources',
      city: 'Mumbai',
      state: 'Maharashtra',
      gstNumber: '27AABCT1234D1Z5',
    },
    {
      email: 'recruitment@fortishealthcare.com',
      companyName: 'Fortis Healthcare Limited',
      industry: 'Healthcare & Hospitals',
      companySize: '10000+',
      website: 'https://fortishealthcare.com',
      description:
        'Fortis Healthcare is one of India\'s leading integrated healthcare delivery service providers with a network of 27 hospitals, 4500+ beds, and over 23,000 employees across the country. Fortis actively recruits medical officers, nursing staff, and hospital security personnel from the defence establishment. Veterans from the Army Medical Corps, Army Nursing Corps, and similar organisations bring clinical discipline and emergency management experience that is directly applicable in our high-pressure hospital environment.',
      contactPersonName: 'Mr. Sudhir Bhatt',
      contactPersonDesignation: 'Vice President, Talent Acquisition',
      city: 'Gurugram',
      state: 'Haryana',
      gstNumber: '06AABCF1234E1Z1',
    },
    {
      email: 'veterans@g4sindia.com',
      companyName: 'G4S India Private Limited',
      industry: 'Security Services & Facility Management',
      companySize: '10000+',
      website: 'https://g4sindia.com',
      description:
        'G4S India is a leading integrated security solutions provider operating across India with over 60,000 trained security professionals. A global G4S company, G4S India specialises in manned guarding, electronic security, cash management, and facility management services. Veterans constitute over 40% of our senior security management cadre and we are committed to being the employer of choice for retiring defence and CAPF personnel. G4S India is a certified "Veteran-Friendly Employer" on VREF.',
      contactPersonName: 'Col (Retd) Arvind Kapoor',
      contactPersonDesignation: 'Director, Veteran Recruitment',
      city: 'Gurugram',
      state: 'Haryana',
      gstNumber: '06AABCG1234F1Z2',
    },
    {
      email: 'veterans.careers@wipro.com',
      companyName: 'Wipro Limited',
      industry: 'Information Technology & IT Services',
      companySize: '10000+',
      website: 'https://wipro.com',
      description:
        'Wipro Limited is a leading global information technology, consulting and business process services company. Wipro\'s "Mission Brave Heart" programme is a dedicated initiative to hire, train and integrate veterans into the IT industry. We recognize that veterans bring cyber-discipline, team leadership, and mission-critical thinking to technology roles. We offer specialised re-skilling programmes in cloud computing, cybersecurity, and data analytics designed specifically for veterans transitioning to IT careers.',
      contactPersonName: 'Ms. Preethi Nair',
      contactPersonDesignation: 'Senior HR Manager, Veterans Programme',
      city: 'Bengaluru',
      state: 'Karnataka',
      gstNumber: '29AABCW1234G1Z3',
    },
    {
      email: 'hr@mahindralogistics.com',
      companyName: 'Mahindra Logistics Limited',
      industry: 'Logistics & Supply Chain',
      companySize: '5000-10000',
      website: 'https://mahindralogistics.com',
      description:
        'Mahindra Logistics Limited (MLL) is one of India\'s leading integrated third-party logistics (3PL) service providers and a part of the Mahindra Group. MLL offers supply chain management, express logistics, and freight forwarding services across 1,500+ locations in India. With a fleet of over 35,000 vehicles, MLL is the natural home for veterans with logistics, transport, fleet management, and supply chain expertise. Our "VetConnect" initiative provides a fast-track joining process for defence veterans.',
      contactPersonName: 'Mr. Rajeev Pillai',
      contactPersonDesignation: 'Head, Human Resources',
      city: 'Mumbai',
      state: 'Maharashtra',
      gstNumber: '27AABCM1234H1Z4',
    },
  ];

  const createdEmployers: Array<{ userId: string; profileId: string; companyName: string }> = [];

  for (const emp of employersData) {
    const { contacts: _c, ...restEmp } = emp as typeof emp & { contacts?: unknown };
    const user = await prisma.user.upsert({
      where: { email: emp.email },
      update: {},
      create: {
        email: emp.email,
        passwordHash: employerPassword,
        role: UserRole.EMPLOYER,
        isVerified: true,
        isActive: true,
      },
    });

    const profile = await prisma.employerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        companyName: emp.companyName,
        industry: emp.industry,
        companySize: emp.companySize,
        website: emp.website,
        description: emp.description,
        contactPersonName: emp.contactPersonName,
        contactPersonDesignation: emp.contactPersonDesignation,
        city: emp.city,
        state: emp.state,
        gstNumber: emp.gstNumber,
        isVerified: true,
      },
    });

    createdEmployers.push({ userId: user.id, profileId: profile.id, companyName: emp.companyName });
    console.log('Employer created:', emp.companyName);
  }

  // ─── VETERAN USERS + PROFILES ─────────────────────────────────────────────
  console.log('Creating veteran profiles...');

  const veteranPassword = await hashPassword('Veteran@123!');

  const veteransData = [
    // a. Naib Subedar Ram Bahadur Rana - Culinary
    {
      email: 'ram.rana@vref.in',
      phone: '09412012345',
      fullName: 'Ram Bahadur Rana',
      rank: 'Naib Subedar',
      rankCategory: RankCategory.JCO,
      organisation: Organisation.ARMY,
      serviceNumber: '15/GR/9872',
      age: 58,
      dateOfRetirement: new Date('2018-06-30'),
      yearsOfService: 30,
      state: 'Uttarakhand',
      district: 'Pithoragarh',
      currentCity: 'Dehradun',
      bio: 'Naib Subedar Ram Bahadur Rana retired from the 5th Gurkha Rifles after 30 years of distinguished service. He served as the Senior Cook (Khansama) and later Unit Catering Havildar, managing large-scale field kitchen operations for over 500 personnel. His expertise spans Indian regional cuisine, continental cooking, and large-scale ration planning. He managed Officers\' Mess operations during high-altitude deployments in Siachen and was commended for maintaining nutritional standards under extreme conditions. Now seeks a senior catering management role in hospitality.',
      openToWork: true,
      expectedSalaryMin: 35000,
      expectedSalaryMax: 55000,
      skills: [
        { skillName: 'Large-Scale Kitchen Management', skillCategory: SkillCategory.CULINARY, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 25 },
        { skillName: 'Indian & Continental Cuisine', skillCategory: SkillCategory.CULINARY, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 28 },
        { skillName: 'Food Safety & Hygiene (FSSAI)', skillCategory: SkillCategory.CULINARY, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 5 },
        { skillName: 'Ration Management & Procurement', skillCategory: SkillCategory.LOGISTICS_SUPPLY_CHAIN, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 20 },
        { skillName: 'Team Leadership', skillCategory: SkillCategory.TRAINING_EDUCATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
      ],
      awards: [
        { awardName: 'Chief of Army Staff Commendation Card', awardedBy: 'Chief of Army Staff', year: 2015, description: 'For exceptional catering management during Operation Meghdoot (Siachen Glacier)' },
        { awardName: 'GOC-in-C Commendation', awardedBy: 'GOC-in-C Northern Command', year: 2010 },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: '5th Battalion, 5th Gurkha Rifles', postingLocation: 'Shillong, Siachen, Ranikhet', fromDate: new Date('1988-09-15'), toDate: new Date('2018-06-30'), roleTitle: 'Senior JCO (Catering)', highlights: 'Managed Officers\' Mess and Troops\' Mess operations for 500+ personnel in peace and field conditions including Siachen Glacier.' },
        { organisation: Organisation.ARMY, unit: 'Regimental Centre, 5GR Shillong', postingLocation: 'Shillong', fromDate: new Date('2012-01-01'), toDate: new Date('2018-06-30'), roleTitle: 'Catering Instructor', highlights: 'Trained 200+ recruits in basic cooking, food safety, and mess management as part of initial military training.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Dehradun', 'Delhi', 'Uttarakhand'], preferredSectors: ['Hospitality', 'Catering', 'Hotels'], willingToRelocate: true, willingForNightShift: true, willingForField: true },
    },

    // b. Havildar Rajesh Kumar Yadav - Drivers/Transport
    {
      email: 'rajesh.yadav@vref.in',
      phone: '09415023456',
      fullName: 'Rajesh Kumar Yadav',
      rank: 'Havildar',
      rankCategory: RankCategory.OR,
      organisation: Organisation.ARMY,
      serviceNumber: 'JC-897654',
      age: 52,
      dateOfRetirement: new Date('2020-03-31'),
      yearsOfService: 24,
      state: 'Uttar Pradesh',
      district: 'Varanasi',
      currentCity: 'Varanasi',
      bio: 'Havildar Rajesh Kumar Yadav served in the Army Service Corps (ASC) as a Class-I HMV driver and later as a Driver Instructor. He holds driving licenses for Heavy Motor Vehicles, Armoured Vehicles, and light aircraft fuel bowsers. He drove convoys through some of India\'s most challenging terrain including Zoji La in winter and the Andaman convoy routes. He has zero accidents in 24 years of service and is trained in defensive driving, first aid, and vehicle maintenance.',
      openToWork: true,
      expectedSalaryMin: 28000,
      expectedSalaryMax: 45000,
      skills: [
        { skillName: 'Heavy Motor Vehicle (HMV) Driving', skillCategory: SkillCategory.DRIVERS_TRANSPORT, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 22 },
        { skillName: 'Convoy Management', skillCategory: SkillCategory.LOGISTICS_SUPPLY_CHAIN, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'Vehicle Maintenance (Basic)', skillCategory: SkillCategory.ENGINEERING_TECHNICAL, proficiencyLevel: ProficiencyLevel.Intermediate, yearsExp: 20 },
        { skillName: 'Defensive Driving & Route Planning', skillCategory: SkillCategory.DRIVERS_TRANSPORT, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 18 },
      ],
      awards: [
        { awardName: 'Army Chief\'s Commendation Card', awardedBy: 'Chief of Army Staff', year: 2018, description: 'For safe convoy operations over 500 Zoji La crossings without a single incident' },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: '510 ASC Battalion', postingLocation: 'Udhampur, Zoji La, Port Blair', fromDate: new Date('1996-04-01'), toDate: new Date('2020-03-31'), roleTitle: 'HMV Driver / Driver Instructor', highlights: 'Completed over 800 convoy missions in J&K, Ladakh, and Andaman. Trained 45 drivers in the final 3 years of service.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Varanasi', 'Lucknow', 'Delhi', 'UP'], preferredSectors: ['Logistics', 'Transport', 'Hospitality'], willingToRelocate: true, willingForNightShift: true, willingForField: true },
    },

    // c. Sub Inspector Deepak Meena - Combat/Security
    {
      email: 'deepak.meena@vref.in',
      phone: '09414034567',
      fullName: 'Deepak Meena',
      rank: 'Sub Inspector',
      rankCategory: RankCategory.JCO,
      organisation: Organisation.CRPF,
      serviceNumber: 'CRPF/SI/1987/04321',
      age: 48,
      dateOfRetirement: new Date('2022-09-30'),
      yearsOfService: 22,
      state: 'Rajasthan',
      district: 'Ajmer',
      currentCity: 'Ajmer',
      bio: 'Sub Inspector Deepak Meena served in the CRPF\'s elite CoBRA (Commando Battalion for Resolute Action) unit engaged in anti-Naxal operations in Bastar and Abujhmad. He has extensive experience in jungle warfare, counter-insurgency, intelligence gathering, and crowd management. Highly decorated for his operational service, he now seeks a senior security management role in corporate or industrial security.',
      openToWork: true,
      expectedSalaryMin: 40000,
      expectedSalaryMax: 65000,
      skills: [
        { skillName: 'Executive & VIP Protection', skillCategory: SkillCategory.COMBAT_SECURITY, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 10 },
        { skillName: 'Security Risk Assessment', skillCategory: SkillCategory.COMBAT_SECURITY, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'Counter-Insurgency Operations', skillCategory: SkillCategory.COMBAT_SECURITY, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'Team Management (50+ personnel)', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 12 },
        { skillName: 'Crisis Management & Incident Response', skillCategory: SkillCategory.COMBAT_SECURITY, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 18 },
      ],
      awards: [
        { awardName: 'Police Medal for Gallantry', awardedBy: 'President of India', year: 2019, description: 'For exceptional courage during anti-Naxal operation in Bijapur district, Chhattisgarh' },
        { awardName: 'DG CRPF Commendation Disc', awardedBy: 'Director General, CRPF', year: 2016 },
      ],
      serviceRecords: [
        { organisation: Organisation.CRPF, unit: '210 CoBRA Battalion', postingLocation: 'Jagdalpur, Bijapur, Sukma', fromDate: new Date('2014-06-01'), toDate: new Date('2022-09-30'), roleTitle: 'Sub Inspector (CoBRA Commando)', highlights: 'Led platoon operations in 42 anti-Naxal missions in Bastar Division. Responsible for team of 22 commandos.' },
        { organisation: Organisation.CRPF, unit: '88 Battalion CRPF', postingLocation: 'Srinagar, Pulwama', fromDate: new Date('2000-04-01'), toDate: new Date('2014-05-30'), roleTitle: 'Assistant Sub Inspector → Sub Inspector', highlights: 'Counter-terrorism duties in J&K for 14 years.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Ajmer', 'Jaipur', 'Delhi', 'Gurugram'], preferredSectors: ['Security', 'Corporate Security', 'Facility Management'], willingToRelocate: true, willingForNightShift: false, willingForField: true },
    },

    // d. Captain Priya Sharma - Medical/Paramedic
    {
      email: 'priya.sharma@vref.in',
      phone: '09871045678',
      fullName: 'Priya Sharma',
      rank: 'Captain',
      rankCategory: RankCategory.Officer,
      organisation: Organisation.ARMY,
      serviceNumber: 'IC-67891',
      age: 42,
      dateOfRetirement: new Date('2021-07-31'),
      yearsOfService: 13,
      state: 'Delhi',
      district: 'South Delhi',
      currentCity: 'New Delhi',
      bio: 'Captain Priya Sharma (Retd) is a qualified MBBS doctor from AFMC Pune who served in the Army Medical Corps. She has extensive experience in emergency medicine, field surgery support, trauma management, and military occupational health. Posted at Command Hospital Pune and multiple field hospitals, she is skilled in managing medical emergencies with limited resources. She is now seeking a senior clinical or healthcare management role in a reputed hospital group.',
      openToWork: true,
      expectedSalaryMin: 80000,
      expectedSalaryMax: 150000,
      skills: [
        { skillName: 'Emergency Medicine & Trauma Care', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 12 },
        { skillName: 'Medical Administration & Health Records', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 8 },
        { skillName: 'Occupational Health Management', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 7 },
        { skillName: 'Field Surgery & Casualty Evacuation', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 10 },
        { skillName: 'Healthcare Team Leadership', skillCategory: SkillCategory.TRAINING_EDUCATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 8 },
      ],
      awards: [
        { awardName: 'Vishisht Seva Medal (VSM)', awardedBy: 'President of India', year: 2020, description: 'For distinguished medical service during COVID-19 pandemic and exemplary dedication to patient care' },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: 'Command Hospital (Southern Command), Pune', postingLocation: 'Pune, Pathankot, Uri', fromDate: new Date('2008-07-01'), toDate: new Date('2021-07-31'), roleTitle: 'Medical Officer / Graded Specialist', highlights: 'Managed Emergency Medicine OPD, performed over 200 surgical assists, led COVID isolation ward during pandemic.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Delhi', 'Gurugram', 'Noida', 'Pune'], preferredSectors: ['Healthcare', 'Hospital', 'Pharmaceuticals'], willingToRelocate: false, willingForNightShift: true, willingForField: false },
    },

    // e. JCO Mohan Singh Rawat - IT/Telecom (Signals)
    {
      email: 'mohan.rawat@vref.in',
      phone: '09816056789',
      fullName: 'Mohan Singh Rawat',
      rank: 'Junior Commissioned Officer (Naib Subedar)',
      rankCategory: RankCategory.JCO,
      organisation: Organisation.ARMY,
      serviceNumber: 'JC-443210',
      age: 55,
      dateOfRetirement: new Date('2019-11-30'),
      yearsOfService: 28,
      state: 'Himachal Pradesh',
      district: 'Mandi',
      currentCity: 'Shimla',
      bio: 'Naib Subedar Mohan Singh Rawat served in the Corps of Signals for 28 years, specialising in tactical communications, satellite communication systems, and radio network management. He managed brigade-level communication networks during major exercises and operations including Operation Rhino in Assam. He is proficient in HF/VHF radio systems, field telephone exchanges, and has undergone training in VSAT satellite communication. He seeks a role in telecommunications network operations or IT infrastructure support.',
      openToWork: true,
      expectedSalaryMin: 35000,
      expectedSalaryMax: 55000,
      skills: [
        { skillName: 'HF/VHF Radio Communications', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 25 },
        { skillName: 'VSAT Satellite Communication', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 10 },
        { skillName: 'Network Troubleshooting', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'Field Deployment & Operations', skillCategory: SkillCategory.LOGISTICS_SUPPLY_CHAIN, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 25 },
      ],
      awards: [
        { awardName: 'Army Chief\'s Commendation Card', awardedBy: 'Chief of Army Staff', year: 2017, description: 'Outstanding management of communications network during multi-corps exercise in Ladakh' },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: '1 Corps Signals Regiment', postingLocation: 'Mathura, Ladakh, Guwahati, Allahabad', fromDate: new Date('1991-08-01'), toDate: new Date('2019-11-30'), roleTitle: 'JCO Signals / Communication Centre Supervisor', highlights: 'Managed communications for Corps-level HQ with 150+ communication nodes. Supervised 30 Signals ORs.' },
      ],
      preferences: { preferredJobTypes: ['FullTime', 'Contract'], preferredLocations: ['Shimla', 'Chandigarh', 'Delhi'], preferredSectors: ['Telecom', 'IT Infrastructure', 'Government'], willingToRelocate: true, willingForNightShift: true, willingForField: true },
    },

    // f. Wing Commander Anil Mehta - Aviation Support
    {
      email: 'anil.mehta@vref.in',
      phone: '09325067890',
      fullName: 'Anil Mehta',
      rank: 'Wing Commander',
      rankCategory: RankCategory.Officer,
      organisation: Organisation.AIR_FORCE,
      serviceNumber: 'IC-25834F',
      age: 52,
      dateOfRetirement: new Date('2019-03-31'),
      yearsOfService: 28,
      state: 'Maharashtra',
      district: 'Pune',
      currentCity: 'Pune',
      bio: 'Wing Commander Anil Mehta (Retd) served in the Indian Air Force as a Fighter Ground Attack pilot flying MiG-27 and Jaguar aircraft before transitioning to the ground instructional and administrative branch. He has 2,400+ flying hours and specialized in aircrew training, flight safety, and aviation operations management. He commanded a Flying Training Unit and served as Station Adjutant at AFS Pune. Post-retirement, he has completed an Executive MBA from SPJIMR and seeks roles in aviation management, airline operations, or corporate leadership.',
      openToWork: true,
      expectedSalaryMin: 120000,
      expectedSalaryMax: 200000,
      skills: [
        { skillName: 'Aviation Operations Management', skillCategory: SkillCategory.AVIATION_SUPPORT, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'Flight Safety & Airworthiness', skillCategory: SkillCategory.AVIATION_SUPPORT, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 15 },
        { skillName: 'Aircrew Training & Instruction', skillCategory: SkillCategory.TRAINING_EDUCATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 12 },
        { skillName: 'Strategic Planning & Administration', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 18 },
        { skillName: 'Crisis & Emergency Management', skillCategory: SkillCategory.DISASTER_MANAGEMENT, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 20 },
      ],
      awards: [
        { awardName: 'Vayu Sena Medal (Gallantry)', awardedBy: 'President of India', year: 2005, description: 'For exceptional airmanship during an emergency landing of Jaguar aircraft at Gorakhpur' },
        { awardName: 'AOC-in-C Commendation', awardedBy: 'Air Officer Commanding-in-Chief, SW Air Command', year: 2015 },
      ],
      serviceRecords: [
        { organisation: Organisation.AIR_FORCE, unit: 'No. 224 Squadron "Warlords" (Jaguar)', postingLocation: 'Gorakhpur, Ambala, Jamnagar', fromDate: new Date('1991-03-01'), toDate: new Date('2005-12-31'), roleTitle: 'Fighter Pilot / Flight Commander', highlights: '2,400+ flying hours on MiG-27ML and Jaguar IS/IB aircraft. Flight Commander for 3 years.' },
        { organisation: Organisation.AIR_FORCE, unit: 'Air Force Academy, Dundigal', postingLocation: 'Hyderabad', fromDate: new Date('2006-01-01'), toDate: new Date('2019-03-31'), roleTitle: 'Directing Staff / Flight Safety Officer / OC Training', highlights: 'Trained 340+ pilots as Directing Staff. Served as Station Flight Safety Officer for 4 years.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Pune', 'Mumbai', 'Delhi', 'Bengaluru'], preferredSectors: ['Aviation', 'Airlines', 'Defence Aerospace', 'Corporate'], willingToRelocate: true, willingForNightShift: false, willingForField: false },
    },

    // g. Havildar Santosh Patil - Engineering/Technical (EME)
    {
      email: 'santosh.patil@vref.in',
      phone: '09921078901',
      fullName: 'Santosh Patil',
      rank: 'Havildar',
      rankCategory: RankCategory.OR,
      organisation: Organisation.ARMY,
      serviceNumber: 'EME/15983741',
      age: 49,
      dateOfRetirement: new Date('2021-08-31'),
      yearsOfService: 22,
      state: 'Maharashtra',
      district: 'Satara',
      currentCity: 'Pune',
      bio: 'Havildar Santosh Patil served in the Corps of Electronics and Mechanical Engineers (EME) as a Vehicle Mechanic Grade-1, specializing in diesel engines, hydraulic systems, and tracked vehicle maintenance. He maintained and repaired T-72 tanks, BMP-II infantry fighting vehicles, and a wide range of wheeled military vehicles. He is a certified Master Technician from DEME (Baroda) and holds a diploma in Mechanical Engineering. He now seeks a role as a maintenance technician or workshop supervisor in automobile or heavy equipment industry.',
      openToWork: true,
      expectedSalaryMin: 32000,
      expectedSalaryMax: 50000,
      skills: [
        { skillName: 'Diesel Engine Overhauling', skillCategory: SkillCategory.ENGINEERING_TECHNICAL, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'Hydraulic & Pneumatic Systems', skillCategory: SkillCategory.ENGINEERING_TECHNICAL, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'Vehicle Diagnostics & Repair', skillCategory: SkillCategory.ENGINEERING_TECHNICAL, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 22 },
        { skillName: 'Workshop Management', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 8 },
        { skillName: 'Quality Control & Inspection', skillCategory: SkillCategory.ENGINEERING_TECHNICAL, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 10 },
      ],
      awards: [
        { awardName: 'GOC-in-C Commendation', awardedBy: 'GOC-in-C Southern Command', year: 2019, description: 'For maintaining 100% vehicle availability of armoured regiment during Operation Vijay Shakti' },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: '509 EME Battalion', postingLocation: 'Jodhpur, Jhansi, Nashik', fromDate: new Date('1999-09-01'), toDate: new Date('2021-08-31'), roleTitle: 'Vehicle Mechanic Grade-1 / Workshop Supervisor', highlights: 'Maintained fleet of 120 vehicles including T-72 MBTs and BMP-IIs. Supervised workshop of 18 technicians.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Pune', 'Mumbai', 'Nashik', 'Aurangabad'], preferredSectors: ['Automobile', 'Manufacturing', 'Heavy Equipment'], willingToRelocate: true, willingForNightShift: true, willingForField: true },
    },

    // h. Sub Inspector Rekha Devi - Administration
    {
      email: 'rekha.devi@vref.in',
      phone: '09934089012',
      fullName: 'Rekha Devi',
      rank: 'Sub Inspector',
      rankCategory: RankCategory.JCO,
      organisation: Organisation.CISF,
      serviceNumber: 'CISF/SI/W/3421',
      age: 45,
      dateOfRetirement: new Date('2022-12-31'),
      yearsOfService: 20,
      state: 'Bihar',
      district: 'Muzaffarpur',
      currentCity: 'Patna',
      bio: 'Sub Inspector Rekha Devi served in the Central Industrial Security Force for 20 years, primarily in administrative and human resource management roles. She managed payroll, leave records, disciplinary proceedings, and welfare activities for a unit of 400 CISF personnel at Barauni Refinery and Barh Super Thermal Power Station. Skilled in government administration, record-keeping, and HR processes, she now seeks an administrative manager or HR executive role in a corporate or government PSU setting.',
      openToWork: true,
      expectedSalaryMin: 35000,
      expectedSalaryMax: 55000,
      skills: [
        { skillName: 'HR Administration & Payroll', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 18 },
        { skillName: 'Record Management & Documentation', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'Disciplinary Proceedings & Compliance', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 12 },
        { skillName: 'Welfare Coordination', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 10 },
        { skillName: 'MS Office & Government e-Office', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Intermediate, yearsExp: 8 },
      ],
      awards: [
        { awardName: 'DG CISF Commendation Disc', awardedBy: 'Director General, CISF', year: 2020, description: 'Outstanding administrative management during COVID-19 lockdown, ensuring uninterrupted security of critical infrastructure' },
      ],
      serviceRecords: [
        { organisation: Organisation.CISF, unit: 'CISF Unit BSEB Barauni', postingLocation: 'Barauni, Barh, Patna', fromDate: new Date('2002-09-01'), toDate: new Date('2022-12-31'), roleTitle: 'Sub Inspector (Admin) / Company Commander', highlights: 'Administrative head for 400-strong CISF unit at Bihar\'s largest thermal power station. Managed payroll, ration, and welfare activities.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Patna', 'Delhi', 'Muzaffarpur'], preferredSectors: ['Administration', 'HR', 'PSU', 'Government'], willingToRelocate: false, willingForNightShift: false, willingForField: false },
    },

    // i. Naik Subedar Balvinder Singh - Training/Education
    {
      email: 'balvinder.singh@vref.in',
      phone: '09815090123',
      fullName: 'Balvinder Singh',
      rank: 'Naib Subedar',
      rankCategory: RankCategory.JCO,
      organisation: Organisation.ARMY,
      serviceNumber: 'JC-390821',
      age: 54,
      dateOfRetirement: new Date('2017-04-30'),
      yearsOfService: 26,
      state: 'Punjab',
      district: 'Amritsar',
      currentCity: 'Amritsar',
      bio: 'Naib Subedar Balvinder Singh served as a Physical Training Instructor (PTI) in the Army Physical Training Corps for 26 years. He trained thousands of soldiers in physical fitness, combat fitness, obstacle courses, and sports. He has represented the Army in boxing (National champion 1998) and hockey, and has conducted PT camps for recruits at the Infantry Training Centre, Belgaum. He now seeks a role as a fitness trainer, sports coach, or training manager in a corporate or educational institution.',
      openToWork: true,
      expectedSalaryMin: 30000,
      expectedSalaryMax: 50000,
      skills: [
        { skillName: 'Physical Training & Fitness Instruction', skillCategory: SkillCategory.TRAINING_EDUCATION, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 26 },
        { skillName: 'Sports Coaching (Boxing, Hockey)', skillCategory: SkillCategory.TRAINING_EDUCATION, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'Obstacle Training & Combat Fitness', skillCategory: SkillCategory.TRAINING_EDUCATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 24 },
        { skillName: 'Curriculum Development (PT)', skillCategory: SkillCategory.TRAINING_EDUCATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 12 },
      ],
      awards: [
        { awardName: 'All India Armed Forces Boxing Championship - Gold', awardedBy: 'Chief of Army Staff', year: 1998, description: 'National level boxing champion, light heavyweight category' },
        { awardName: 'Army Chief\'s Commendation Card', awardedBy: 'Chief of Army Staff', year: 2012 },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: 'Army Physical Training Corps / ITC Belgaum', postingLocation: 'Pune, Belgaum, Firozpur, Amritsar', fromDate: new Date('1991-05-01'), toDate: new Date('2017-04-30'), roleTitle: 'Physical Training Instructor (JCO)', highlights: 'Trained 5,000+ soldiers over career. PT Director for two battalions. Commanded PT wing at Infantry Training Centre, Belgaum.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Amritsar', 'Chandigarh', 'Delhi', 'Punjab'], preferredSectors: ['Education', 'Sports', 'Fitness', 'Corporate Wellness'], willingToRelocate: false, willingForNightShift: false, willingForField: true },
    },

    // j. Colonel Sanjay Verma - Intelligence/Analysis
    {
      email: 'sanjay.verma@vref.in',
      phone: '09810101234',
      fullName: 'Sanjay Verma',
      rank: 'Colonel',
      rankCategory: RankCategory.Officer,
      organisation: Organisation.ARMY,
      serviceNumber: 'IC-44217',
      age: 58,
      dateOfRetirement: new Date('2015-06-30'),
      yearsOfService: 34,
      state: 'Delhi',
      district: 'Central Delhi',
      currentCity: 'New Delhi',
      bio: 'Colonel Sanjay Verma (Retd) is a distinguished intelligence officer who served in the Military Intelligence branch for over 20 of his 34 years of service. He has worked on strategic analysis, threat assessment, and cross-border intelligence operations. He commanded an intelligence gathering unit in J&K and served in joint intelligence coordination roles with the IB and RAW. He holds an MA in Strategic Studies from Madras University and is a graduate of the National Defence College, New Delhi. Post-retirement, he has been a security consultant and strategic advisor to private sector firms and seeks senior advisory or intelligence analysis roles.',
      openToWork: true,
      expectedSalaryMin: 150000,
      expectedSalaryMax: 300000,
      skills: [
        { skillName: 'Strategic Intelligence Analysis', skillCategory: SkillCategory.INTELLIGENCE_ANALYSIS, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'Security Risk Assessment & Mitigation', skillCategory: SkillCategory.COMBAT_SECURITY, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 25 },
        { skillName: 'Open Source Intelligence (OSINT)', skillCategory: SkillCategory.INTELLIGENCE_ANALYSIS, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'Corporate Security & Anti-Espionage', skillCategory: SkillCategory.INTELLIGENCE_ANALYSIS, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 8 },
        { skillName: 'Senior Leadership & Stakeholder Management', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
      ],
      awards: [
        { awardName: 'Vishisht Seva Medal (VSM)', awardedBy: 'President of India', year: 2013 },
        { awardName: 'COAS Commendation Card', awardedBy: 'Chief of Army Staff', year: 2008 },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: 'Military Intelligence (Multiple Postings)', postingLocation: 'J&K, Delhi, Kolkata, Chennai', fromDate: new Date('1981-06-01'), toDate: new Date('2015-06-30'), roleTitle: 'Intelligence Officer → MI Directorate', highlights: 'Served in tactical, operational, and strategic intelligence roles. Commanded an intelligence gathering unit in Kashmir Valley.' },
      ],
      preferences: { preferredJobTypes: ['FullTime', 'Contract'], preferredLocations: ['Delhi', 'Gurugram', 'Mumbai'], preferredSectors: ['Consulting', 'Defence', 'Corporate Security', 'Think Tanks'], willingToRelocate: false, willingForNightShift: false, willingForField: false },
    },

    // k. Asst Commandant Kavita Krishnan - Disaster Management
    {
      email: 'kavita.krishnan@vref.in',
      phone: '09895112345',
      fullName: 'Kavita Krishnan',
      rank: 'Assistant Commandant',
      rankCategory: RankCategory.Officer,
      organisation: Organisation.NDRF,
      serviceNumber: 'NDRF/AC/2010/0092',
      age: 44,
      dateOfRetirement: new Date('2022-02-28'),
      yearsOfService: 16,
      state: 'Kerala',
      district: 'Ernakulam',
      currentCity: 'Kochi',
      bio: 'Assistant Commandant Kavita Krishnan served in the National Disaster Response Force (NDRF) as a specialist rescue officer. She led NDRF teams in major disaster response operations including the Kerala Floods (2018 and 2019), Cyclone Fani (Odisha 2019), and the Chamoli disaster (Uttarakhand 2021). She is trained in swift water rescue, structural collapse search and rescue (USAR), CBRN (Chemical, Biological, Radiological, Nuclear) response, and medical first response. She now seeks roles in disaster management, corporate emergency response, or EHS management.',
      openToWork: true,
      expectedSalaryMin: 70000,
      expectedSalaryMax: 120000,
      skills: [
        { skillName: 'Disaster Response & USAR', skillCategory: SkillCategory.DISASTER_MANAGEMENT, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 16 },
        { skillName: 'Flood Rescue & Swift Water Operations', skillCategory: SkillCategory.DISASTER_MANAGEMENT, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 14 },
        { skillName: 'CBRN Response', skillCategory: SkillCategory.DISASTER_MANAGEMENT, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 10 },
        { skillName: 'Emergency Medical First Response', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'EHS & Safety Management', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 8 },
      ],
      awards: [
        { awardName: 'Home Minister\'s Medal for Excellence in Disaster Management', awardedBy: 'Ministry of Home Affairs', year: 2019, description: 'For exceptional leadership during Kerala Floods 2018, rescuing over 200 civilians' },
      ],
      serviceRecords: [
        { organisation: Organisation.NDRF, unit: '4th Battalion NDRF, Arakkonam', postingLocation: 'Arakkonam, Odisha, Kerala, Uttarakhand', fromDate: new Date('2006-03-01'), toDate: new Date('2022-02-28'), roleTitle: 'Assistant Commandant (Rescue & Relief)', highlights: 'Led 40-member rescue team in 15 major disaster response operations. Certified USAR Team Leader (UN Standards).' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Kochi', 'Thiruvananthapuram', 'Bengaluru', 'Delhi'], preferredSectors: ['Disaster Management', 'EHS', 'Industrial Safety', 'NGO'], willingToRelocate: true, willingForNightShift: true, willingForField: true },
    },

    // l. Major Rohit Gupta - Construction/Engineering (MES)
    {
      email: 'rohit.gupta@vref.in',
      phone: '09899123456',
      fullName: 'Rohit Gupta',
      rank: 'Major',
      rankCategory: RankCategory.Officer,
      organisation: Organisation.MES,
      serviceNumber: 'IC-58934E',
      age: 50,
      dateOfRetirement: new Date('2020-09-30'),
      yearsOfService: 22,
      state: 'Haryana',
      district: 'Panchkula',
      currentCity: 'Panchkula',
      bio: 'Major Rohit Gupta (Retd) served in the Military Engineer Services (MES) as a Garrison Engineer and later Executive Engineer. He has managed construction and infrastructure projects worth over Rs. 200 crore, including airfield construction at Leh, residential accommodation projects for armed forces, and road construction in border areas. A Civil Engineering graduate from IIT Roorkee and a registered member of the Institution of Engineers India (IEI), he now seeks senior project management or civil engineering leadership roles in infrastructure or real estate.',
      openToWork: true,
      expectedSalaryMin: 90000,
      expectedSalaryMax: 160000,
      skills: [
        { skillName: 'Civil Engineering & Infrastructure Projects', skillCategory: SkillCategory.CONSTRUCTION_ENGINEERING, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 22 },
        { skillName: 'Project Management (Large Scale)', skillCategory: SkillCategory.CONSTRUCTION_ENGINEERING, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 18 },
        { skillName: 'Quality Control & Contract Management', skillCategory: SkillCategory.CONSTRUCTION_ENGINEERING, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'AutoCAD & Engineering Drawing', skillCategory: SkillCategory.ENGINEERING_TECHNICAL, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 20 },
        { skillName: 'Budget Management & Cost Control', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 12 },
      ],
      awards: [
        { awardName: 'Vishisht Seva Medal (VSM)', awardedBy: 'President of India', year: 2018, description: 'For outstanding engineering achievement in completing Leh airfield expansion under extreme altitude and weather conditions' },
      ],
      serviceRecords: [
        { organisation: Organisation.MES, unit: 'CE (Army) Chandimandir / Garrison Engineer Leh', postingLocation: 'Chandigarh, Leh, Delhi Cantt, Pune', fromDate: new Date('1998-07-01'), toDate: new Date('2020-09-30'), roleTitle: 'Executive Engineer / Garrison Engineer', highlights: 'Managed construction projects worth Rs. 200+ crore. Airfield expansion at Leh completed 3 months ahead of schedule.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Panchkula', 'Chandigarh', 'Delhi', 'Noida'], preferredSectors: ['Infrastructure', 'Real Estate', 'Government Projects', 'Construction'], willingToRelocate: true, willingForNightShift: false, willingForField: true },
    },

    // m. Chief Petty Officer Dinesh Shetty - IT/Cyber (Navy)
    {
      email: 'dinesh.shetty@vref.in',
      phone: '09901134567',
      fullName: 'Dinesh Shetty',
      rank: 'Chief Petty Officer',
      rankCategory: RankCategory.OR,
      organisation: Organisation.NAVY,
      serviceNumber: 'M-214567',
      age: 46,
      dateOfRetirement: new Date('2021-10-31'),
      yearsOfService: 21,
      state: 'Karnataka',
      district: 'Mangaluru',
      currentCity: 'Bengaluru',
      bio: 'Chief Petty Officer Dinesh Shetty served in the Indian Navy in the Communications and Electronic Warfare branch, specializing in network security, cryptography, and naval communication systems. He has hands-on experience with naval firewall systems, encrypted naval communications, and cybersecurity incident response. He completed advanced training in Network Security from DRDO\'s Centre for AI and Robotics (CAIR). He now seeks a cybersecurity analyst, network security engineer, or IT security manager role in corporate sector.',
      openToWork: true,
      expectedSalaryMin: 65000,
      expectedSalaryMax: 110000,
      skills: [
        { skillName: 'Network Security & Firewalls', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 15 },
        { skillName: 'Cybersecurity Incident Response', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 10 },
        { skillName: 'Cryptography & Encrypted Communications', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 18 },
        { skillName: 'Electronic Warfare Systems', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 12 },
        { skillName: 'Linux/Unix Server Administration', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 8 },
      ],
      awards: [
        { awardName: 'CNS Commendation Card', awardedBy: 'Chief of Naval Staff', year: 2019, description: 'For detection and neutralisation of a sophisticated cyber intrusion attempt on naval communication system' },
      ],
      serviceRecords: [
        { organisation: Organisation.NAVY, unit: 'INS Shivaji (Lonavala) / Communication Centre Mumbai', postingLocation: 'Mumbai, Kochi, Visakhapatnam, Karwar', fromDate: new Date('2000-09-01'), toDate: new Date('2021-10-31'), roleTitle: 'CPO Communications / Cryptographer', highlights: 'Managed encrypted naval communication networks. Led cybersecurity incident response for Naval Western Fleet.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Bengaluru', 'Mumbai', 'Hyderabad', 'Pune'], preferredSectors: ['IT', 'Cybersecurity', 'Defence Tech', 'Banking'], willingToRelocate: true, willingForNightShift: false, willingForField: false },
    },

    // n. Havildar/Nursing Assistant Geeta Kumari - Medical/Nursing
    {
      email: 'geeta.kumari@vref.in',
      phone: '09431145678',
      fullName: 'Geeta Kumari',
      rank: 'Havildar (Nursing Assistant)',
      rankCategory: RankCategory.OR,
      organisation: Organisation.ARMY,
      serviceNumber: 'NA/4721893',
      age: 50,
      dateOfRetirement: new Date('2019-06-30'),
      yearsOfService: 22,
      state: 'Jharkhand',
      district: 'Ranchi',
      currentCity: 'Ranchi',
      bio: 'Havildar Geeta Kumari served as a Nursing Assistant in the Army Nursing Corps, providing patient care in general ward, surgical ward, and ICU settings at Military Hospitals in Ranchi, Jalandhar, and Delhi. She has experience in wound dressing, IV medication administration, patient vital monitoring, and post-operative care. She holds an ANM qualification from the Army and has additional training in neonatal care and infection control. She seeks a nursing or health worker role in a hospital or healthcare institution.',
      openToWork: true,
      expectedSalaryMin: 25000,
      expectedSalaryMax: 40000,
      skills: [
        { skillName: 'General & Surgical Nursing', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'ICU Patient Care', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 10 },
        { skillName: 'Wound Care & Dressing', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 22 },
        { skillName: 'Infection Control & Sterilization', skillCategory: SkillCategory.MEDICAL_PARAMEDIC, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 18 },
      ],
      awards: [
        { awardName: 'DGMS Commendation', awardedBy: 'Director General, Medical Services (Army)', year: 2016, description: 'Outstanding patient care during dengue epidemic at MH Jalandhar' },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: 'Military Hospital Ranchi / MH Jalandhar / AIIMS (Army)', postingLocation: 'Ranchi, Jalandhar, Delhi', fromDate: new Date('1997-08-01'), toDate: new Date('2019-06-30'), roleTitle: 'Nursing Assistant (Havildar)', highlights: 'Provided nursing care in General, Surgical, and ICU wards. Senior Ward Havildar for 6 years at MH Ranchi.' },
      ],
      preferences: { preferredJobTypes: ['FullTime', 'PartTime'], preferredLocations: ['Ranchi', 'Patna', 'Kolkata'], preferredSectors: ['Healthcare', 'Nursing Homes', 'Hospitals'], willingToRelocate: false, willingForNightShift: true, willingForField: false },
    },

    // o. JWO Prakash Nair - Logistics/Stores
    {
      email: 'prakash.nair@vref.in',
      phone: '09447156789',
      fullName: 'Prakash Nair',
      rank: 'Junior Warrant Officer',
      rankCategory: RankCategory.JCO,
      organisation: Organisation.ARMY,
      serviceNumber: 'JC-501234',
      age: 53,
      dateOfRetirement: new Date('2018-12-31'),
      yearsOfService: 25,
      state: 'Kerala',
      district: 'Thrissur',
      currentCity: 'Thiruvananthapuram',
      bio: 'Junior Warrant Officer Prakash Nair served in the Army Service Corps (ASC) as a Stores and Supplies specialist for 25 years. He managed divisional supply depots holding inventory worth over Rs. 50 crore, overseeing ration supply, POL (Petroleum, Oil and Lubricants) management, and general stores. Experienced in GFR compliance, government procurement procedures, stock accounting, and supply chain coordination. He now seeks roles in warehouse management, supply chain, or procurement management.',
      openToWork: true,
      expectedSalaryMin: 38000,
      expectedSalaryMax: 60000,
      skills: [
        { skillName: 'Warehouse & Inventory Management', skillCategory: SkillCategory.LOGISTICS_SUPPLY_CHAIN, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 24 },
        { skillName: 'Supply Chain Coordination', skillCategory: SkillCategory.LOGISTICS_SUPPLY_CHAIN, proficiencyLevel: ProficiencyLevel.Expert, yearsExp: 20 },
        { skillName: 'Government Procurement & GFR', skillCategory: SkillCategory.ADMINISTRATION, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 15 },
        { skillName: 'POL Management', skillCategory: SkillCategory.LOGISTICS_SUPPLY_CHAIN, proficiencyLevel: ProficiencyLevel.Advanced, yearsExp: 18 },
        { skillName: 'ERP / Inventory Software (ARMS)', skillCategory: SkillCategory.IT_CYBER, proficiencyLevel: ProficiencyLevel.Intermediate, yearsExp: 8 },
      ],
      awards: [
        { awardName: 'GOC-in-C Commendation', awardedBy: 'GOC-in-C Southern Command', year: 2015, description: 'Flawless inventory management of forward supply depot during multi-corps exercise with zero accounting discrepancies' },
      ],
      serviceRecords: [
        { organisation: Organisation.ARMY, unit: '536 ASC Battalion / 91 Field Supply Depot', postingLocation: 'Allahabad, Pune, Trivandrum, Bikaner', fromDate: new Date('1993-12-01'), toDate: new Date('2018-12-31'), roleTitle: 'JWO (Stores) / Supply Depot Superintendent', highlights: 'Managed depots holding inventory of Rs. 50+ crore. Responsible for ration, POL, and ordnance supply to 3,000+ troops.' },
      ],
      preferences: { preferredJobTypes: ['FullTime'], preferredLocations: ['Thiruvananthapuram', 'Kochi', 'Bengaluru', 'Chennai'], preferredSectors: ['Logistics', 'Warehousing', 'Supply Chain', 'FMCG'], willingToRelocate: true, willingForNightShift: false, willingForField: true },
    },
  ];

  const createdVeterans: Array<{ userId: string; profileId: string; fullName: string }> = [];

  for (const vet of veteransData) {
    const { skills, awards, serviceRecords, preferences, ...vetData } = vet;

    const user = await prisma.user.upsert({
      where: { email: vetData.email },
      update: {},
      create: {
        email: vetData.email,
        phone: vetData.phone,
        passwordHash: veteranPassword,
        role: UserRole.VETERAN,
        isVerified: true,
        isActive: true,
      },
    });

    const { email: _e, phone: _p, ...profileData } = vetData;

    const profile = await prisma.veteranProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        ...profileData,
        isProfileComplete: true,
      },
    });

    // Skills
    for (const skill of skills) {
      await prisma.veteranSkill.create({ data: { veteranId: profile.id, ...skill } });
    }

    // Awards
    for (const award of awards) {
      await prisma.veteranAward.create({ data: { veteranId: profile.id, ...award } });
    }

    // Service records
    for (const sr of serviceRecords) {
      await prisma.veteranServiceRecord.create({ data: { veteranId: profile.id, ...sr } });
    }

    // Preferences
    await prisma.veteranPreference.create({
      data: {
        veteranId: profile.id,
        ...preferences,
      },
    });

    createdVeterans.push({ userId: user.id, profileId: profile.id, fullName: vetData.fullName });
    console.log('Veteran created:', vetData.fullName);
  }

  // ─── JOB LISTINGS ─────────────────────────────────────────────────────────
  console.log('Creating job listings...');

  const leela = createdEmployers.find((e) => e.companyName.includes('Leela'))!;
  const fortis = createdEmployers.find((e) => e.companyName.includes('Fortis'))!;
  const g4s = createdEmployers.find((e) => e.companyName.includes('G4S'))!;
  const wipro = createdEmployers.find((e) => e.companyName.includes('Wipro'))!;
  const mahindra = createdEmployers.find((e) => e.companyName.includes('Mahindra'))!;

  const leelaProfile = await prisma.employerProfile.findUnique({ where: { userId: leela.userId } });
  const fortisProfile = await prisma.employerProfile.findUnique({ where: { userId: fortis.userId } });
  const g4sProfile = await prisma.employerProfile.findUnique({ where: { userId: g4s.userId } });
  const wiproProfile = await prisma.employerProfile.findUnique({ where: { userId: wipro.userId } });
  const mahindraProfile = await prisma.employerProfile.findUnique({ where: { userId: mahindra.userId } });

  const jobsData = [
    {
      employerId: leelaProfile!.id,
      title: 'Chef / Catering Operations Manager',
      description: `The Leela Palaces is seeking an experienced Catering Operations Manager to oversee kitchen operations and catering services at our Delhi or Mumbai property. This role is specifically tailored for Indian Army, CRPF, or BSF veterans who have served in catering and mess management roles.\n\nYou will manage a team of 20-30 kitchen staff, oversee procurement and food safety compliance, and ensure the delivery of The Leela's legendary service standards. Experience in large-scale catering, officer's mess management, or field kitchen operations is highly valued.`,
      requirements: `- Minimum 20 years of service with at least 10 years in catering/mess management\n- Experience managing kitchen for 200+ covers daily\n- Knowledge of FSSAI regulations\n- Demonstrated leadership of 20+ staff\n- Willingness to work in shifts`,
      skillsRequired: ['Kitchen Management', 'Food Safety', 'Team Leadership', 'Indian Cuisine', 'Procurement'],
      jobCategory: SkillCategory.CULINARY,
      location: 'New Delhi / Mumbai',
      salaryMin: 45000,
      salaryMax: 70000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'CRPF', 'BSF'],
      preferredRankCategories: ['JCO', 'OR'],
      minYearsService: 15,
      maxAgeYears: 60,
    },
    {
      employerId: g4sProfile!.id,
      title: 'Security Operations Manager',
      description: `G4S India is hiring experienced Security Managers for our corporate and industrial security divisions across Delhi NCR, Mumbai, and Bengaluru. This is a senior leadership role for veterans with extensive security management experience.\n\nAs Security Operations Manager, you will manage a team of 100-500 security personnel at client sites, develop security protocols, conduct threat assessments, and liaise with local law enforcement. G4S offers structured career progression and a competitive salary with allowances.`,
      requirements: `- Retired Sub Inspector or above from CRPF/CISF/BSF/Army or equivalent\n- Minimum 20 years of service in security/law enforcement\n- Strong knowledge of security risk assessment\n- Experience managing large teams (50+)\n- Valid EX-PM/Pension holder preferred`,
      skillsRequired: ['Security Management', 'Risk Assessment', 'Team Leadership', 'Incident Management'],
      jobCategory: SkillCategory.COMBAT_SECURITY,
      location: 'Delhi NCR / Mumbai / Bengaluru',
      salaryMin: 50000,
      salaryMax: 80000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['CRPF', 'CISF', 'BSF', 'ARMY'],
      preferredRankCategories: ['JCO', 'Officer'],
      minYearsService: 18,
      maxAgeYears: 58,
    },
    {
      employerId: mahindraProfile!.id,
      title: 'Fleet & Logistics Manager',
      description: `Mahindra Logistics Limited is seeking a Fleet & Logistics Manager for our North India operations hub at Greater Noida. This role is ideal for veterans from the Army Service Corps, CRPF logistics wing, or any transport regiment.\n\nYou will manage a fleet of 200+ trucks and tempos, oversee route planning, fuel management, driver welfare, and ensure timely deliveries for our key clients including Mahindra & Mahindra automotive plants. Veterans with convoy management and fleet operations experience are strongly preferred.`,
      requirements: `- 15+ years military service with logistics/transport experience\n- Valid HMV driving license preferred\n- Experience managing 50+ vehicles or drivers\n- Familiarity with fleet management software\n- Strong vendor management skills`,
      skillsRequired: ['Fleet Management', 'Route Planning', 'Logistics', 'Driver Management', 'HMV'],
      jobCategory: SkillCategory.DRIVERS_TRANSPORT,
      location: 'Greater Noida, Uttar Pradesh',
      salaryMin: 40000,
      salaryMax: 65000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'CRPF', 'BSF'],
      preferredRankCategories: ['JCO', 'OR'],
      minYearsService: 15,
      maxAgeYears: 56,
    },
    {
      employerId: wiproProfile!.id,
      title: 'IT Security Analyst (Cybersecurity)',
      description: `Wipro's Mission Brave Heart programme is hiring IT Security Analysts for our Bengaluru, Pune, and Hyderabad delivery centres. This role is exclusively for veterans who have served in Signals, Electronic Warfare, Navy Communications, or any technical/IT branch of the armed forces.\n\nWipro will provide a structured 4-week onboarding and skills bridging programme before you join. You will work on network security monitoring, vulnerability assessment, and security incident response for Wipro's global banking and financial services clients.`,
      requirements: `- Service in Signals Corps, Navy EW, DRDO, or equivalent technical branch\n- Understanding of networking, firewalls, and cybersecurity fundamentals\n- Willingness to learn and adapt to corporate IT environment\n- Wipro provides full training — civilian IT certifications not mandatory\n- Minimum 10 years of service`,
      skillsRequired: ['Network Security', 'Cybersecurity', 'Firewalls', 'Incident Response', 'Linux'],
      jobCategory: SkillCategory.IT_CYBER,
      location: 'Bengaluru / Pune / Hyderabad',
      salaryMin: 60000,
      salaryMax: 100000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'NAVY', 'AIR_FORCE'],
      preferredRankCategories: ['OR', 'JCO', 'Officer'],
      minYearsService: 10,
      maxAgeYears: 52,
    },
    {
      employerId: fortisProfile!.id,
      title: 'Head of Hospital Security',
      description: `Fortis Healthcare is looking for a Head of Hospital Security for our flagship Fortis Memorial Research Institute (FMRI) in Gurugram. This is a critical senior leadership role responsible for the physical security, emergency response, and crowd management at one of India's largest and busiest private hospitals.\n\nYou will manage a team of 150+ security personnel, coordinate with Delhi Police and Haryana Police, develop emergency response protocols, and ensure the safety of patients, visitors, and staff. You will also oversee CCTV surveillance, access control systems, and VIP security for visiting dignitaries.`,
      requirements: `- Retired Inspector/Sub Inspector or above from CISF/CRPF/Police/Army\n- 20+ years of service\n- Experience in institutional security (hospitals, airports, critical infrastructure preferred)\n- Knowledge of emergency response and crowd management\n- Excellent communication skills in Hindi and English`,
      skillsRequired: ['Institutional Security', 'Emergency Response', 'CCTV', 'Access Control', 'Team Leadership'],
      jobCategory: SkillCategory.COMBAT_SECURITY,
      location: 'Gurugram, Haryana',
      salaryMin: 60000,
      salaryMax: 95000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['CISF', 'CRPF', 'ARMY', 'BSF'],
      preferredRankCategories: ['JCO', 'Officer'],
      minYearsService: 18,
      maxAgeYears: 58,
    },
    {
      employerId: leelaProfile!.id,
      title: 'Catering Supervisor (Banquets)',
      description: `The Leela is hiring Catering Supervisors for our banquet and events division at The Leela Ambience Gurugram. This role suits veterans who have served as catering OR or NCO in the Army, CRPF, or BSF and have experience in organised large-scale food service.\n\nYou will supervise food service during banquets of 100-2000 persons, ensure food quality and hygiene standards, manage a team of 15-20 service staff, and coordinate between kitchen and banquet floor. The Leela provides comprehensive hospitality training.`,
      requirements: `- Havildar or equivalent rank from catering branch\n- 15+ years service with catering experience\n- FSSAI Food Handler Certificate (or willingness to obtain)\n- Good physical fitness for standing duties\n- Hindi and basic English communication`,
      skillsRequired: ['Catering', 'Food Service', 'Hygiene', 'Team Supervision', 'Banquet Management'],
      jobCategory: SkillCategory.CULINARY,
      location: 'Gurugram, Haryana',
      salaryMin: 30000,
      salaryMax: 45000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'CRPF', 'BSF', 'CISF'],
      preferredRankCategories: ['OR', 'JCO'],
      minYearsService: 12,
      maxAgeYears: 56,
    },
    {
      employerId: g4sProfile!.id,
      title: 'Site Engineer (Civil & Infrastructure)',
      description: `G4S India's Infrastructure Services Division is expanding and seeks Site Engineers with civil engineering expertise for project supervision roles at Delhi Metro, NHAI road projects, and industrial construction sites. This role is specifically for MES veterans who have supervised government construction projects.\n\nYou will supervise contractor work, check quality of construction materials, ensure compliance with safety norms, maintain daily progress reports, and liaise with client engineering teams. G4S provides all necessary site PPE and equipment.`,
      requirements: `- Diploma or degree in Civil Engineering\n- Service in Military Engineer Services (MES) or equivalent for 15+ years\n- Experience in project supervision at government scale\n- Knowledge of AutoCAD and estimation`,
      skillsRequired: ['Civil Engineering', 'Project Supervision', 'Quality Control', 'AutoCAD', 'Safety Management'],
      jobCategory: SkillCategory.CONSTRUCTION_ENGINEERING,
      location: 'Delhi NCR / Haryana',
      salaryMin: 45000,
      salaryMax: 70000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['MES', 'ARMY'],
      preferredRankCategories: ['OR', 'JCO', 'Officer'],
      minYearsService: 15,
      maxAgeYears: 55,
    },
    {
      employerId: fortisProfile!.id,
      title: 'Medical Officer (Emergency Medicine)',
      description: `Fortis Healthcare is recruiting Medical Officers for its Emergency Medicine departments across Delhi NCR hospitals (Fortis Vasant Kunj, Fortis Noida, Fortis Faridabad). This is a full-time clinical role for retired Army Medical Corps or Navy Medical officers with MBBS and emergency medicine experience.\n\nYou will manage emergency presentations, perform initial stabilisation and triage, work in a team environment with specialist consultants, and manage a 12-hour shift duty roster. Fortis provides CME support and professional development. MCI registration mandatory.`,
      requirements: `- MBBS from a recognised medical college (MCI registered)\n- Service in Army Medical Corps / Navy / IAF Medical Services\n- Emergency medicine experience essential\n- Willingness to work rotational shifts including nights\n- Delhi Medical Council registration preferred`,
      skillsRequired: ['Emergency Medicine', 'Patient Management', 'Trauma Care', 'Clinical Decision Making'],
      jobCategory: SkillCategory.MEDICAL_PARAMEDIC,
      location: 'Delhi NCR (Multiple Locations)',
      salaryMin: 90000,
      salaryMax: 140000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'NAVY', 'AIR_FORCE'],
      preferredRankCategories: ['Officer'],
      minYearsService: 8,
      maxAgeYears: 58,
    },
    {
      employerId: g4sProfile!.id,
      title: 'Training Manager (Security Personnel)',
      description: `G4S India Training Academy at Manesar is hiring Training Managers to design and deliver security training programmes for G4S's 60,000+ security force across India. This is ideal for veterans who have served as Training Officers or PT Instructors.\n\nYou will develop training curricula, conduct training sessions, manage training records, and evaluate trainee performance. Modules include physical fitness, first aid, fire safety, access control, and soft skills. Travel to G4S client sites across India may be required.`,
      requirements: `- Officer/JCO rank in Army/CRPF/CISF with training/instruction experience\n- Experience as PTI, Training Officer, or Instructor in service\n- Good communication skills (English/Hindi)\n- Computer literacy (MS Office)\n- Willingness to travel 30-40% of time`,
      skillsRequired: ['Training Delivery', 'Curriculum Development', 'Physical Training', 'First Aid', 'Security Training'],
      jobCategory: SkillCategory.TRAINING_EDUCATION,
      location: 'Manesar, Haryana',
      salaryMin: 45000,
      salaryMax: 70000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'CRPF', 'CISF'],
      preferredRankCategories: ['JCO', 'Officer'],
      minYearsService: 15,
      maxAgeYears: 55,
    },
    {
      employerId: mahindraProfile!.id,
      title: 'Logistics Coordinator (Supply Chain)',
      description: `Mahindra Logistics is hiring Logistics Coordinators for its Pune and Mumbai distribution centres to support operations for Mahindra & Mahindra automotive plants. This role is ideal for ASC veterans or CRPF supply branch veterans with stores and supply chain experience.\n\nYou will coordinate inbound/outbound logistics, maintain inventory records, liaise with transport vendors, track consignments using MLL's logistics software, and generate daily MIS reports for management. Full training on MLL's ERP systems is provided.`,
      requirements: `- 15+ years service in ASC, supply/stores branch, or equivalent\n- Experience with inventory management systems\n- Basic computer skills (Excel, email)\n- Knowledge of procurement and warehousing procedures\n- Good Hindi and English communication`,
      skillsRequired: ['Supply Chain', 'Inventory Management', 'Vendor Coordination', 'ERP Systems', 'Reporting'],
      jobCategory: SkillCategory.LOGISTICS_SUPPLY_CHAIN,
      location: 'Pune / Mumbai, Maharashtra',
      salaryMin: 32000,
      salaryMax: 50000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'CRPF', 'BSF'],
      preferredRankCategories: ['OR', 'JCO'],
      minYearsService: 12,
      maxAgeYears: 55,
    },
    {
      employerId: wiproProfile!.id,
      title: 'Physical Security Consultant',
      description: `Wipro's Risk & Compliance practice is hiring Physical Security Consultants to advise our banking and financial services clients on physical security architecture, access control systems, and corporate security governance. This is a consulting role for senior officers who have deep expertise in security operations.\n\nYou will conduct security audits, assess physical security vulnerabilities at client premises (bank branches, data centres), recommend countermeasures, and assist in implementing security policies. Travel to client locations across India (40-50%) is required.`,
      requirements: `- Colonel/Lt Col or equivalent Inspector General level officer\n- 25+ years security/intelligence service\n- Experience in security auditing or consulting preferred\n- Excellent report writing and presentation skills in English\n- ASIS membership or CPP certification preferred but not mandatory`,
      skillsRequired: ['Security Auditing', 'Risk Assessment', 'Physical Security', 'Consulting', 'Report Writing'],
      jobCategory: SkillCategory.INTELLIGENCE_ANALYSIS,
      location: 'Bengaluru / Mumbai (Pan-India travel)',
      salaryMin: 120000,
      salaryMax: 200000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'CRPF', 'BSF', 'INTELLIGENCE_BUREAU'],
      preferredRankCategories: ['Officer'],
      minYearsService: 22,
      maxAgeYears: 60,
    },
    {
      employerId: leelaProfile!.id,
      title: 'HR Manager (Admin & Welfare)',
      description: `The Leela Palace New Delhi is seeking an HR Manager (Administration & Employee Welfare) for its 800-employee Delhi property. This role is specifically suited for veterans from administrative branches who have experience in HR management, welfare coordination, and government-compliant record-keeping.\n\nYou will manage employee welfare programmes, handle grievances, maintain employee records, coordinate with PF/ESIC authorities, organise welfare activities, and support the CHRO in HR operations. The Leela provides thorough induction and hospitality HR training to experienced veterans joining from service.`,
      requirements: `- Subedar Major/JCO or equivalent from admin/welfare branch\n- 20+ years service with administrative and HR experience\n- Knowledge of PF, ESIC, gratuity regulations\n- Computer literacy (Excel/Word/HRMS)\n- Good English communication skills`,
      skillsRequired: ['HR Administration', 'Employee Welfare', 'Record Management', 'Compliance', 'PF/ESIC'],
      jobCategory: SkillCategory.ADMINISTRATION,
      location: 'New Delhi',
      salaryMin: 40000,
      salaryMax: 65000,
      salaryType: SalaryType.Monthly,
      jobType: JobType.FullTime,
      preferredOrganisations: ['ARMY', 'CISF', 'CRPF'],
      preferredRankCategories: ['JCO', 'Officer'],
      minYearsService: 18,
      maxAgeYears: 56,
    },
  ];

  const createdJobs: string[] = [];
  for (const job of jobsData) {
    const created = await prisma.jobListing.create({
      data: {
        ...job,
        isApproved: true,
        isActive: true,
        isFeatured: Math.random() > 0.6,
      },
    });
    createdJobs.push(created.id);
    console.log('Job created:', created.title);
  }

  // ─── SAMPLE APPLICATIONS ──────────────────────────────────────────────────
  console.log('Creating sample applications...');

  // Ram Bahadur Rana applies to Chef at Leela
  const ramProfile = createdVeterans.find((v) => v.fullName === 'Ram Bahadur Rana')!;
  const chefJob = createdJobs[0];
  await prisma.jobApplication.create({
    data: {
      jobId: chefJob,
      veteranId: ramProfile.profileId,
      coverLetter: 'Namaskar. I am Naib Subedar (Retd) Ram Bahadur Rana, having served 30 years in the Indian Army Catering Corps including challenging field postings at Siachen Glacier. I believe my experience managing catering for 500+ personnel and my commendation from the Chief of Army Staff for maintaining nutritional standards under extreme conditions makes me an ideal candidate for your prestigious establishment. I am eager to bring Army discipline and my passion for Indian cuisine to The Leela.',
      status: 'Shortlisted',
    },
  });

  // Deepak Meena applies to Security Ops Manager at G4S
  const deepakProfile = createdVeterans.find((v) => v.fullName === 'Deepak Meena')!;
  const secJob = createdJobs[1];
  await prisma.jobApplication.create({
    data: {
      jobId: secJob,
      veteranId: deepakProfile.profileId,
      coverLetter: 'I am Sub Inspector (Retd) Deepak Meena, a decorated CRPF CoBRA commando with 22 years of operational security experience in India\'s most challenging theatres including Bastar and J&K. I am the recipient of the Police Medal for Gallantry and am confident my operational expertise, team leadership skills, and security knowledge will add significant value to G4S India\'s security operations.',
      status: 'Interview',
      interviewDate: new Date('2026-04-15T10:00:00'),
    },
  });

  // Dinesh Shetty applies to IT Security at Wipro
  const dineshProfile = createdVeterans.find((v) => v.fullName === 'Dinesh Shetty')!;
  const itJob = createdJobs[3];
  await prisma.jobApplication.create({
    data: {
      jobId: itJob,
      veteranId: dineshProfile.profileId,
      coverLetter: 'I am Chief Petty Officer (Retd) Dinesh Shetty from the Indian Navy\'s Electronic Warfare branch. Over 21 years, I specialised in naval network security, cryptographic systems, and cybersecurity incident response. I was commended by the Chief of Naval Staff for detecting and neutralising a sophisticated cyber intrusion. I am excited about Wipro\'s Mission Brave Heart programme and look forward to transitioning my military cybersecurity expertise to the corporate IT sector.',
      status: 'Applied',
    },
  });

  // Priya Sharma applies to Medical Officer at Fortis
  const priyaProfile = createdVeterans.find((v) => v.fullName === 'Priya Sharma')!;
  const medJob = createdJobs[7];
  await prisma.jobApplication.create({
    data: {
      jobId: medJob,
      veteranId: priyaProfile.profileId,
      coverLetter: 'I am Captain (Retd) Dr. Priya Sharma, MBBS from AFMC Pune, with 13 years of clinical service in the Army Medical Corps across field hospitals and Command Hospital Pune. My experience includes emergency medicine, trauma management, and COVID isolation ward leadership. I hold MCI registration and am eager to continue my medical practice at Fortis Healthcare, one of India\'s premier hospital groups.',
      status: 'Offered',
    },
  });

  // Prakash Nair applies to Logistics Coordinator at Mahindra
  const prakashProfile = createdVeterans.find((v) => v.fullName === 'Prakash Nair')!;
  const logJob = createdJobs[9];
  await prisma.jobApplication.create({
    data: {
      jobId: logJob,
      veteranId: prakashProfile.profileId,
      coverLetter: 'I am Junior Warrant Officer (Retd) Prakash Nair from the Army Service Corps, with 25 years of logistics and supply chain management experience. I managed depots holding inventory worth Rs. 50 crore and have expertise in inventory control, procurement, and supply coordination. Mahindra Logistics\'s VetConnect initiative impressed me greatly and I am eager to bring military-grade supply chain discipline to your operations.',
      status: 'Reviewed',
    },
  });

  console.log('Applications created');

  // ─── SUCCESS STORIES ──────────────────────────────────────────────────────
  console.log('Creating success stories...');

  // Need a published story from an older veteran profile - use Balvinder Singh
  const balvinderProfile = createdVeterans.find((v) => v.fullName === 'Balvinder Singh')!;
  await prisma.successStory.create({
    data: {
      veteranId: balvinderProfile.profileId,
      headline: 'From Army Boxing Champion to Corporate Fitness Head: Balvinder\'s Second Innings',
      story: `When Naib Subedar Balvinder Singh hung up his PTI vest after 26 years in the Army Physical Training Corps, he was worried. "I was 54 years old, and all I knew was physical training and boxing. I thought civilian companies would not want me," he recalls.\n\nThrough VREF, Balvinder connected with a Corporate Wellness Manager at a leading IT company in Gurugram. "They didn't just want me to run a gym — they wanted me to build a wellness culture for 5,000 employees. I designed their entire corporate wellness programme." Today, Balvinder leads a team of 8 fitness trainers and coaches the company's cricket and boxing teams. His salary nearly matches what he earned in the Army, with additional allowances.\n\n"VREF understood that my 26 years of teaching discipline and pushing people beyond their limits was exactly what corporate India needed. They helped me see my own value," he says. His message to fellow PTIs and sports instructors: "Do not underestimate what you know. Civilian companies are desperately looking for exactly what we bring from the military."`,
      companyPlacedAt: 'A Leading IT Services Company, Gurugram',
      roleTitle: 'Head of Corporate Wellness & Physical Training',
      salaryRange: 'Rs. 45,000 - 55,000 per month',
      isApproved: true,
      publishedAt: new Date('2026-01-15'),
    },
  });

  const mohanaProfile = createdVeterans.find((v) => v.fullName === 'Mohan Singh Rawat')!;
  await prisma.successStory.create({
    data: {
      veteranId: mohanaProfile.profileId,
      headline: 'Signals JCO to Telecom Network Engineer: Mohan\'s Seamless Transition',
      story: `Naib Subedar Mohan Singh Rawat spent 28 years in the Corps of Signals managing communication networks for Army Corps-level headquarters in Ladakh and Assam. When he retired at 55, he was initially daunted by the civilian telecom industry. "I thought private companies would want young graduates, not a 55-year-old JCO."\n\nVREF connected Mohan with a telecom tower company that was specifically looking for someone who could manage remote site network operations — exactly what Mohan had done for the Army in Ladakh. "In the Army, I managed VSAT networks at 18,000 feet with no power backup. Managing telecom towers in Himachal Pradesh is a picnic by comparison," he laughs.\n\nHe was offered the role of Regional Network Operations Supervisor within two weeks of his VREF profile going live. His Army knowledge of VSAT systems, radio propagation, and field troubleshooting was directly applicable. "The civilian telecom world needs experienced hands. VREF helped them see that military experience is a massive advantage, not a disadvantage."`,
      companyPlacedAt: 'Indus Towers Limited, Himachal Pradesh',
      roleTitle: 'Regional Network Operations Supervisor',
      salaryRange: 'Rs. 38,000 - 45,000 per month',
      isApproved: true,
      publishedAt: new Date('2026-02-10'),
    },
  });

  await prisma.successStory.create({
    data: {
      veteranId: priyaProfile.profileId,
      headline: 'Army Doctor Finds New Mission at Fortis: Dr. Priya\'s Healthcare Journey Continues',
      story: `Captain (Retd) Dr. Priya Sharma's transition from Army medical officer to Fortis Healthcare was almost seamless — but not without its challenges. "The Army gives you incredible training in emergency medicine and working under pressure with limited resources. But civilian hospitals have their own protocols, their own software systems, and very different patient dynamics," she explains.\n\nAfter her initial application through VREF, Fortis Healthcare's talent team reached out within 3 days. "What surprised me was how highly they valued Army Medical Corps experience. They specifically wanted someone who could handle mass casualty situations — something I had trained for throughout my career." After a comprehensive interview and credential verification, Dr. Priya was offered a Medical Officer position in the Emergency Medicine department at Fortis Vasant Kunj.\n\n"The patient volumes are much higher than I expected — sometimes 200+ emergency cases in a 12-hour shift. But Army training prepares you for exactly this kind of controlled chaos." She is now pursuing her postgraduate Diploma in Emergency Medicine through Fortis's CME support programme. "VREF didn't just find me a job — they found me a mission."`,
      companyPlacedAt: 'Fortis Memorial Research Institute, Gurugram',
      roleTitle: 'Medical Officer (Emergency Medicine)',
      salaryRange: 'Rs. 95,000 - 1,10,000 per month',
      isApproved: false,
    },
  });

  console.log('Success stories created');

  // ─── SAMPLE POSTS ─────────────────────────────────────────────────────────
  console.log('Creating sample posts...');

  await prisma.post.create({
    data: {
      authorId: admin.id,
      content: `We are proud to announce that VREF has successfully placed its 500th veteran in civilian employment! 🎉\n\nFrom Army cooks finding their calling in 5-star hotels, to Navy cyber specialists joining India's top IT companies, to CRPF commandos securing our nation's corporate infrastructure — every placement is a story of resilience, honour, and a second inning lived with pride.\n\nTo every veteran on this platform: your service is not behind you. It is your greatest qualification. VREF is here to make sure every employer in India knows that.\n\nJai Hind! 🇮🇳\n\n#Veterans #VREF #VeteranEmployment #500Placements #JaiHind`,
      postType: PostType.Announcement,
      visibility: 'Public',
      likesCount: 124,
      commentsCount: 18,
    },
  });

  await prisma.post.create({
    data: {
      authorId: ramProfile.userId,
      content: `After 30 years of cooking for jawans at Siachen and beyond, I never imagined I'd be working at The Leela Hotels managing banquet operations for 500 guests.\n\nThank you VREF for understanding that military catering experience is not just about making dal-roti in the field — it's about precision, nutrition, discipline, and feeding hundreds of people in the toughest conditions imaginable.\n\nTo fellow ex-servicemen in catering: your skills are world-class. Don't let anyone tell you otherwise. Stand tall and apply! 🪖\n\n#RetiredArmy #JCO #MilitaryVeteran #HospitalityJobs #VREF`,
      postType: PostType.Achievement,
      visibility: 'Public',
      likesCount: 87,
      commentsCount: 12,
    },
  });

  await prisma.post.create({
    data: {
      authorId: wiproProfile!.userId,
      content: `Wipro's Mission Brave Heart is open for applications! 🎖️\n\nWe are specifically hiring veterans from:\n✅ Signals Corps\n✅ Navy Electronic Warfare\n✅ IAF Technical Branch\n✅ Any defence technical background\n\nFor roles in: Cybersecurity | Network Operations | IT Infrastructure | Cloud Computing\n\nNO civilian IT experience needed. We provide a fully-funded 4-week onboarding programme.\n\nApply directly through VREF or reach out to us at veterans.careers@wipro.com\n\nDedicated to the brave men and women who secured our digital borders in uniform. Let's secure India's digital future together. 🇮🇳\n\n#WiproCareers #MissionBraveHeart #VeteranHiring #Cybersecurity #ITJobs`,
      postType: PostType.Opportunity,
      visibility: 'Public',
      likesCount: 203,
      commentsCount: 45,
    },
  });

  console.log('Posts created');

  console.log('\n✅ VREF Seed completed successfully!');
  console.log('='.repeat(50));
  console.log('Seeded:');
  console.log('  - 1 Admin user (admin@vref.in)');
  console.log(`  - ${createdBoardMembers.length} Board members`);
  console.log('  - 8 Welfare organisations');
  console.log(`  - ${createdEmployers.length} Employers`);
  console.log(`  - ${createdVeterans.length} Veterans`);
  console.log(`  - ${createdJobs.length} Job listings`);
  console.log('  - 5 Job applications');
  console.log('  - 3 Success stories (2 approved, 1 pending)');
  console.log('  - 3 Posts');
  console.log('='.repeat(50));
}

main().catch(console.error).finally(() => prisma.$disconnect());
