import { NewsItem, EventItem, Department, Official, TouristSite, Document, Vacancy, GovernorMessage, SystemUser, AuditLog, ExecutiveRoleCategory, DocumentCategory } from './types';

export const initialDocumentCategories: DocumentCategory[] = [
  { id: 'doc-cat-1', name: 'Budgets & Financials', code: 'Budget', description: 'County annual budget estimates, review papers, and financial plans', orderIndex: 1 },
  { id: 'doc-cat-1-1', name: 'Approved Budget Estimates', code: 'Approved Budget', parentId: 'doc-cat-1', description: 'Formally approved county budget estimates and gazetted allocations', orderIndex: 1 },
  { id: 'doc-cat-1-2', name: 'Budget Review & Outlook Papers (CBROP)', code: 'CBROP', parentId: 'doc-cat-1', description: 'Annual review of budget implementation and medium-term projections', orderIndex: 2 },
  { id: 'doc-cat-1-3', name: 'County Fiscal Strategy Papers (CFSP)', code: 'CFSP', parentId: 'doc-cat-1', description: 'Strategic financial framework and department ceiling targets', orderIndex: 3 },

  { id: 'doc-cat-2', name: 'Procurement & Tenders', code: 'Tender', description: 'Public procurement notices, tender documents, RFPs, and contract awards', orderIndex: 2 },
  { id: 'doc-cat-2-1', name: 'Active Tenders', code: 'Active Tender', parentId: 'doc-cat-2', description: 'Currently open procurement notices inviting bids', orderIndex: 1 },
  { id: 'doc-cat-2-2', name: 'Tender Awards & Results', code: 'Tender Award', parentId: 'doc-cat-2', description: 'Published procurement evaluation decisions and contract awards', orderIndex: 2 },

  { id: 'doc-cat-3', name: 'Policies & Acts', code: 'Policy', description: 'County legislation, acts, gazette notices, and strategic plan policies', orderIndex: 3 },
  { id: 'doc-cat-3-1', name: 'County Acts & Bills', code: 'Acts & Bills', parentId: 'doc-cat-3', description: 'Legislation passed by the County Assembly and assented to by the Governor', orderIndex: 1 },
  { id: 'doc-cat-3-2', name: 'County Integrated Development Plan (CIDP)', code: 'CIDP', parentId: 'doc-cat-3', description: '5-year flagship masterplan and sectoral policy blueprints', orderIndex: 2 },

  { id: 'doc-cat-4', name: 'Reports & Audits', code: 'Report', description: 'Public participation minutes, performance audits, and quarterly reports', orderIndex: 4 },
  { id: 'doc-cat-4-1', name: 'Auditor General Reports', code: 'Audit Report', parentId: 'doc-cat-4', description: 'Audits by the Office of the Auditor General', orderIndex: 1 },
  { id: 'doc-cat-4-2', name: 'Quarterly Implementation Reports', code: 'Quarterly Report', parentId: 'doc-cat-4', description: 'Quarterly financial and project status reporting', orderIndex: 2 }
];

export const initialExecutiveRoleCategories: ExecutiveRoleCategory[] = [
  { id: 'cat-1', name: 'Governor', code: 'Governor', description: 'Head of the County Executive Government', orderIndex: 1 },
  { id: 'cat-2', name: 'Deputy Governor', code: 'Deputy Governor', description: 'Deputy Head of the Executive', orderIndex: 2 },
  { id: 'cat-3', name: 'County Secretary', code: 'County Secretary', description: 'Head of County Public Service & Executive Cabinet Secretary', orderIndex: 3 },
  { id: 'cat-4', name: 'County Attorney', code: 'County Attorney', description: 'Principal Legal Adviser to the County Government', orderIndex: 4 },
  { id: 'cat-5', name: 'CECM (County Executive Committee Member)', code: 'CECM', description: 'County Executive Cabinet Members heading departments', orderIndex: 5 },
  { id: 'cat-6', name: 'CCO (County Chief Officer)', code: 'CCO', description: 'Departmental Chief Accounting & Administrative Officers', orderIndex: 6 },
];

export const initialSystemUsers: SystemUser[] = [
  {
    id: 'usr-1',
    name: 'Patterson Roge',
    email: 'pattersonroge@taitataveta.go.ke',
    payrollNumber: 'TT-1001',
    password: 'test1234',
    role: 'Super Admin',
    departmentIds: ['*'],
    status: 'Active',
    createdAt: '2026-01-10',
    lastLogin: '2026-07-27 12:30',
    permissions: {
      canAdd: true,
      canEdit: true,
      canSoftDelete: true,
      canHardDelete: true,
      canManageUsers: true,
      canManageGlobalSettings: true,
    }
  },
  {
    id: 'usr-2',
    name: 'Gil Kichoi',
    email: 'gilkichoi@taitataveta.go.ke',
    payrollNumber: 'TT-1002',
    password: 'test1234',
    role: 'Super Admin',
    departmentIds: ['*'],
    status: 'Active',
    createdAt: '2026-02-15',
    lastLogin: '2026-07-27 09:15',
    permissions: {
      canAdd: true,
      canEdit: true,
      canSoftDelete: true,
      canHardDelete: true,
      canManageUsers: true,
      canManageGlobalSettings: true,
    }
  }
];

export const departments: Department[] = [
  // Parent Departments
  { 
    id: 'dept-1', 
    name: 'Devolution, Public Service and Administration', 
    type: 'Department', 
    code: 'DEVOLUTION', 
    description: 'Manages public service delivery, human resources, and county administration.', 
    mandate: 'To ensure efficient public service delivery, effective human resource management, county administrative coordination, and devolution operations.' 
  },
  { 
    id: 'dept-2', 
    name: 'Finance and Economic Planning', 
    type: 'Department', 
    code: 'FINANCE', 
    description: 'Oversees the county budget, revenue collection, and economic planning.', 
    mandate: 'To provide leadership in financial management, economic policy formulation, resource mobilization, and revenue collection.' 
  },
  { 
    id: 'dept-3', 
    name: 'Health Services', 
    type: 'Department', 
    code: 'HEALTH', 
    description: 'Delivers medical care, public health programs, and sanitation services.', 
    mandate: 'To deliver accessible quality medical care, public health interventions, emergency medical services, and sanitation management.' 
  },
  { 
    id: 'dept-4', 
    name: 'Agriculture, Livestock, Fisheries and Irrigation', 
    type: 'Department', 
    code: 'AGRI', 
    description: 'Handles crop development, livestock, fisheries, and cooperative growth.', 
    mandate: 'To promote innovative crop production, livestock extension, sustainable fisheries, irrigation schemes, and cooperative growth.' 
  },
  { 
    id: 'dept-5', 
    name: 'Lands, Physical Planning, Housing, Mining and Energy', 
    type: 'Department', 
    code: 'LANDS', 
    description: 'Regulates land use, physical planning, housing, and local mining sectors.', 
    mandate: 'To regulate county land administration, physical spatial planning, affordable housing development, clean energy, and sustainable local mining.' 
  },
  { 
    id: 'dept-6', 
    name: 'Education, Libraries and Vocational Training Centers (VTCs)', 
    type: 'Department', 
    code: 'EDUCATION', 
    description: 'Oversees early childhood education, village polytechnics, and local libraries.', 
    mandate: 'To oversee early childhood development education (ECDE), vocational training centers (VTCs), and county library services.' 
  },
  { 
    id: 'dept-7', 
    name: 'Trade, Tourism, Culture and Industrialization', 
    type: 'Department', 
    code: 'TRADE', 
    description: 'Promotes local commerce, tourism projects, and industrial growth.', 
    mandate: 'To foster local commerce, single business permit licensing, eco-tourism projects, cultural heritage, and industrial development.' 
  },
  { 
    id: 'dept-8', 
    name: 'Water, Environment, and Climate Change', 
    type: 'Department', 
    code: 'WATER', 
    description: 'Manages natural resources, environmental protection, and water infrastructure.', 
    mandate: 'To manage clean water infrastructure, natural resource conservation, environmental protection, and climate change action.' 
  },
  { 
    id: 'dept-9', 
    name: 'Public Works, Infrastructure and Transport', 
    type: 'Department', 
    code: 'WORKS', 
    description: 'Handles County roads, public buildings, and transport networks.', 
    mandate: 'To design, construct, and maintain county road networks, public buildings, bridges, and transport infrastructure.' 
  },

  // Directorates under Devolution (dept-1)
  { id: 'dir-1-0a', name: 'Directorate of Public Service Management & HR', type: 'Directorate', parentId: 'dept-1', code: 'DIR-HR', headOfUnit: 'Director John Mwavita', description: 'Handles human resource development, staff capacity building, payroll administration, and performance management.', mandate: 'To promote efficient human resource systems and professional public service standards.' },
  { id: 'dir-1-0b', name: 'Directorate of Decentralized Units & Governance', type: 'Directorate', parentId: 'dept-1', code: 'DIR-GOV', headOfUnit: 'Director Alice Mwakio', description: 'Coordinates Sub-County and Ward administration offices, civic education, and public participation.', mandate: 'To strengthen devolution structures, public participation, and grassroots administration.' },

  // Directorates under Finance (dept-2)
  { id: 'dir-1-1', name: 'Directorate of Revenue Mobilization & Collection', type: 'Directorate', parentId: 'dept-2', code: 'DIR-REV', headOfUnit: 'Director David Mutiso', description: 'Oversees county revenue streams, single business permits, land rates, and digital payment portals.', mandate: 'Maximize own-source revenue collection and enforce compliance.' },
  { id: 'dir-1-2', name: 'Directorate of Budget & Economic Planning', type: 'Directorate', parentId: 'dept-2', code: 'DIR-BUDGET', headOfUnit: 'Director Agnes Mwatate', description: 'Coordinates the CIDP, Annual Development Plans (ADP), and county budget formulation.', mandate: 'Formulate sound fiscal policy frameworks and medium-term expenditure plans.' },

  // Units under Revenue Directorate
  { id: 'unit-1-1-1', name: 'Single Business Permits & Licensing Unit', type: 'Unit', parentId: 'dir-1-1', code: 'UNIT-LIC', headOfUnit: 'Unit Manager Peter Mwalimu', description: 'Handles commercial business registration, trade inspections, and permit renewals.', mandate: 'Streamline business licensing and foster a friendly investor environment.' },
  { id: 'unit-1-1-2', name: 'Land Rates & Property Revenue Unit', type: 'Unit', parentId: 'dir-1-1', code: 'UNIT-PROP', headOfUnit: 'Unit Manager Grace Mwanjala', description: 'Manages plot rents, rate valuations, and property tax compliance.', mandate: 'Accurate property valuation and rate ledger administration.' },

  // Directorates under Health Services (dept-3)
  { id: 'dir-2-1', name: 'Directorate of Medical Services & Hospitals', type: 'Directorate', parentId: 'dept-3', code: 'DIR-MED', headOfUnit: 'Dr. Sarah Kinyua', description: 'Oversees referral hospitals, health centers, diagnostic services, and medical supplies.', mandate: 'Ensure operational excellence in clinical care and emergency referral systems.' },
  { id: 'dir-2-2', name: 'Directorate of Preventive & Public Health', type: 'Directorate', parentId: 'dept-3', code: 'DIR-PUBHEALTH', headOfUnit: 'Dr. Mercy Mwakio', description: 'Manages immunizations, sanitation, disease surveillance, and community health networks.', mandate: 'Promote disease prevention and community health promotion.' },

  // Unit under Medical Services Directorate
  { id: 'unit-2-1-1', name: 'Pharmacy & Medical Logistics Supply Unit', type: 'Unit', parentId: 'dir-2-1', code: 'UNIT-LOGISTICS', headOfUnit: 'Pharm. James Mwabili', description: 'Coordinates KEMSA orders, essential drug distribution, and cold-chain storage across all facilities.', mandate: 'Zero stock-outs of essential medicine and healthcare commodities.' },

  // Directorates under Agriculture (dept-4)
  { id: 'dir-4-1', name: 'Directorate of Crop Development & Irrigation', type: 'Directorate', parentId: 'dept-4', code: 'DIR-AGRI', headOfUnit: 'Director James Mwasaru', description: 'Promotes modern crop production techniques, fertilizer subsidy distribution, and irrigation scheme management.', mandate: 'To enhance food security and agricultural productivity.' },
  { id: 'dir-4-2', name: 'Directorate of Livestock Development & Fisheries', type: 'Directorate', parentId: 'dept-4', code: 'DIR-LIVE', headOfUnit: 'Director Mary Manga', description: 'Oversees livestock disease control, artificial insemination, dairy value chains, and sustainable aquaculture.', mandate: 'To expand livestock and fisheries production.' },

  // Directorates under Lands (dept-5)
  { id: 'dir-5-1', name: 'Directorate of Lands & Physical Planning', type: 'Directorate', parentId: 'dept-5', code: 'DIR-LANDS', headOfUnit: 'Director Thomas Mshila', description: 'Regulates spatial planning, urban land demarcation, land adjudication, and GIS mapping.', mandate: 'To manage county land use and physical planning.' },
  { id: 'dir-5-2', name: 'Directorate of Housing, Mining & Energy', type: 'Directorate', parentId: 'dept-5', code: 'DIR-ENERGY', headOfUnit: 'Director Jane Mghenyi', description: 'Oversees social housing development, artisanal mining regulation, and renewable energy adoption.', mandate: 'To promote housing development, safe mining, and clean energy.' },

  // Directorates under Education (dept-6)
  { id: 'dir-6-1', name: 'Directorate of Early Childhood Education (ECDE)', type: 'Directorate', parentId: 'dept-6', code: 'DIR-ECDE', headOfUnit: 'Director Elizabeth Mwadime', description: 'Manages ECDE teacher recruitment, classroom infrastructure, capitation grants, and learning materials.', mandate: 'To deliver quality foundational education for young learners.' },
  { id: 'dir-6-2', name: 'Directorate of Vocational Training Centers (VTCs)', type: 'Directorate', parentId: 'dept-6', code: 'DIR-VTC', headOfUnit: 'Director Patrick Mwakesi', description: 'Oversees technical skill acquisition, polytechnic equipment, instructor deployment, and public libraries.', mandate: 'To empower youth with technical and vocational skills.' },

  // Directorates under Trade & Tourism (dept-7)
  { id: 'dir-7-1', name: 'Directorate of Trade & Industrial Development', type: 'Directorate', parentId: 'dept-7', code: 'DIR-TRADE', headOfUnit: 'Director Christopher Mwamburi', description: 'Supports MSME growth, market infrastructure, trade fair exhibitions, and cooperative industrialization.', mandate: 'To stimulate local commerce and industrial investment.' },
  { id: 'dir-7-2', name: 'Directorate of Tourism & Cultural Heritage', type: 'Directorate', parentId: 'dept-7', code: 'DIR-TOURISM', headOfUnit: 'Director Rose Chao', description: 'Promotes eco-tourism, wildlife conservancies, cultural festivals, and historical site preservation.', mandate: 'To position Taita Taveta as a premier eco-tourism destination.' },

  // Directorates under Water & Environment (dept-8)
  { id: 'dir-8-1', name: 'Directorate of Water & Sanitation Infrastructure', type: 'Directorate', parentId: 'dept-8', code: 'DIR-WATER', headOfUnit: 'Director Eng. Paul Mwala', description: 'Constructs rural boreholes, pipeline networks, water kiosks, and urban sanitation systems.', mandate: 'To ensure sustainable access to clean and safe water.' },
  { id: 'dir-8-2', name: 'Directorate of Environment & Climate Resilience', type: 'Directorate', parentId: 'dept-8', code: 'DIR-ENV', headOfUnit: 'Director Dr. Faith Mzenge', description: 'Coordinates afforestation initiatives, waste management, environmental impact assessments, and climate action funds.', mandate: 'To safeguard environmental resources and build climate resilience.' },

  // Directorates under Public Works (dept-9)
  { id: 'dir-9-1', name: 'Directorate of Roads & Transport Infrastructure', type: 'Directorate', parentId: 'dept-9', code: 'DIR-WORKS', headOfUnit: 'Director Eng. Peter Kituku', description: 'Engineers county roads, bridges, storm water drainage, public building maintenance, and road safety.', mandate: 'To maintain modern transport networks and public works infrastructure.' },
];

export const officials: Official[] = [
  { id: 'off-1', name: 'H.E. Andrew Mwadime', role: 'Governor', type: 'Governor', imagePlaceholder: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80', profile: 'Serving as the 3rd Governor of Taita Taveta County. Committed to economic growth, agricultural transformation, healthcare improvement, and environmental conservation.' },
  { id: 'off-2', name: 'H.E. Christine Kilalo', role: 'Deputy Governor', type: 'Deputy Governor', imagePlaceholder: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80', profile: 'Assisting the Governor in steering county policy, intergovernmental relations, youth empowerment, and gender mainstreaming across all sub-counties.' },
  { id: 'off-cs', name: 'Mr. Patrick Mwakio', role: 'County Secretary', type: 'County Secretary', imagePlaceholder: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80', profile: 'Head of County Public Service and Secretary to the County Executive Committee, ensuring smooth operational coordination across all departments.' },
  { id: 'off-ca', name: 'Adv. Brenda Mwavita', role: 'County Attorney', type: 'County Attorney', imagePlaceholder: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&q=80', profile: 'Principal Legal Adviser to the County Government, overseeing legislative drafting, litigation, and compliance with national and county laws.' },
  { id: 'off-3', name: 'Hon. John Doe', role: 'CECM - Finance & Economic Planning', type: 'CECM', departmentId: 'dept-2', imagePlaceholder: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80', profile: 'Overseeing fiscal responsibility, revenue collection, medium-term expenditure frameworks, and resource allocation.' },
  { id: 'off-4', name: 'Dr. Jane Smith', role: 'CECM - Health Services', type: 'CECM', departmentId: 'dept-3', imagePlaceholder: 'https://images.unsplash.com/photo-1594824436951-7f1269556d32?w=400&q=80', profile: 'Championing universal health coverage, hospital infrastructure upgrades, maternal care, and disease prevention programs.' },
  { id: 'off-5', name: 'Hon. Peter Mwakio', role: 'CECM - Trade, Tourism, Culture and Industrialization', type: 'CECM', departmentId: 'dept-7', imagePlaceholder: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80', profile: 'Promoting commerce, eco-tourism, cultural preservation, and local industrial growth.' },
  { id: 'off-6', name: 'Mr. David Mutiso', role: 'CCO - Finance', type: 'CCO', departmentId: 'dept-2', imagePlaceholder: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80', profile: 'Chief accounting officer managing financial compliance, auditing, and county treasury administration.' },
  { id: 'off-7', name: 'Ms. Sarah Kinyua', role: 'CCO - Public Health', type: 'CCO', departmentId: 'dept-3', imagePlaceholder: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80', profile: 'Directing public health operations, community health promotor networks, and medical supply chain logistics.' },
];

export const newsItems: NewsItem[] = [
  { id: 'news-1', title: 'Governor Launches New Ward at Moi County Referral Hospital', date: '2026-07-20', summary: 'The new maternity ward will increase capacity and improve maternal healthcare services in Voi and surrounding areas.', departmentId: 'dept-3', category: 'Press Release', mainImage: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800&q=80', gallery: ['https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=400&q=80', 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=400&q=80'] },
  { id: 'news-2', title: 'FY 2026/2027 Budget Public Participation Schedule', date: '2026-07-15', summary: 'Citizens are invited to give their views on the upcoming county budget across all sub-counties.', departmentId: 'dept-2', category: 'Notice' },
  { id: 'news-3', title: 'Taita Taveta Shines at the Annual Tourism Expo', date: '2026-07-10', summary: 'The county showcased its rich heritage and wildlife at the national tourism expo, attracting foreign investors.', departmentId: 'dept-7', category: 'General', mainImage: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=80' },
  { id: 'news-4', title: 'Distribution of Subsidized Fertilizer to Farmers in Mwatate', date: '2026-07-05', summary: 'Over 5,000 bags of fertilizer have been distributed to farmers to boost crop yields this season.', departmentId: 'dept-4', category: 'Press Release', mainImage: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&q=80' },
];

export const eventItems: EventItem[] = [
  { id: 'ev-1', title: 'County Health Outreach Day', date: '2026-08-05', location: 'Taveta Sub-County Hospital', departmentId: 'dept-3', mainImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80' },
  { id: 'ev-2', title: 'Tsavo Run 2026', date: '2026-08-15', location: 'Tsavo West National Park', departmentId: 'dept-7', mainImage: 'https://images.unsplash.com/photo-1552674605-173fd4c0f204?w=800&q=80', gallery: ['https://images.unsplash.com/photo-1551632811-561732d1e306?w=400&q=80', 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=400&q=80'] },
  { id: 'ev-3', title: 'Farmers Field Day', date: '2026-08-20', location: 'Wundanyi Agriculture Center', departmentId: 'dept-4', mainImage: 'https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?w=800&q=80' },
  { id: 'ev-4', title: 'Town Hall Meeting: Infrastructure Development', date: '2026-08-28', location: 'Voi Social Hall', departmentId: 'dept-9' },
];

export const touristSites: TouristSite[] = [
  { id: 'ts-1', name: 'Tsavo East National Park', description: 'Famous for its large herds of red-dust-coated elephants and the Yatta Plateau, one of the longest lava flows in the world.', location: 'Voi', imageUrl: 'https://images.unsplash.com/photo-1549473889-14f410d83298?w=800&q=80' },
  { id: 'ts-2', name: 'Tsavo West National Park', description: 'Offers a more rugged, mountainous landscape, featuring the Mzima Springs where hippos and crocodiles can be viewed.', location: 'Mtito Andei / Taveta', imageUrl: 'https://images.unsplash.com/photo-1610996841457-3f82029fbac8?w=800&q=80' },
  { id: 'ts-3', name: 'Taita Hills Wildlife Sanctuary', description: 'A privately owned sanctuary adjacent to Tsavo West, known for excellent game viewing and the iconic Salt Lick Lodge.', location: 'Bura', imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&q=80' },
  { id: 'ts-4', name: 'Lake Jipe', description: 'An inter-territorial lake straddling the border of Kenya and Tanzania, rich in birdlife and offering scenic boat rides.', location: 'Taveta', imageUrl: 'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=800&q=80' },
];

export const officialDocuments: Document[] = [
  { id: 'doc-1', title: 'County Integrated Development Plan (CIDP) 2023-2027', type: 'Policy', datePosted: '2023-08-10', size: '4.5 MB', departmentId: 'dept-2' },
  { id: 'doc-2', title: 'FY 2026/2027 Approved Budget Estimates', type: 'Budget', datePosted: '2026-06-30', size: '2.1 MB', departmentId: 'dept-2' },
  { id: 'doc-3', title: 'Annual Development Plan 2026/2027', type: 'Policy', datePosted: '2025-09-15', size: '1.8 MB', departmentId: 'dept-2' },
  { id: 'doc-4', title: 'TENDER: Construction of ECD Center in Mwatate', type: 'Tender', datePosted: '2026-07-22', size: '850 KB', departmentId: 'dept-6' },
  { id: 'doc-5', title: 'TENDER: Supply of Medical Equipment to Moi Hospital', type: 'Tender', datePosted: '2026-07-25', size: '1.2 MB', departmentId: 'dept-3' },
];

export const vacancies: Vacancy[] = [
  {
    id: 'vac-1',
    title: 'County Director of Health Services',
    category: 'Vacancies',
    departmentId: 'dept-3',
    departmentIds: ['dept-3', 'dept-6'],
    deadline: '2026-08-20T17:00:00',
    type: 'Full-time',
    referenceNo: 'TTC/CPSB/2026/01',
    description: 'The County Public Service Board invites applications from qualified candidates for the position of County Director of Health Services to lead healthcare policy implementation, hospital administration, and public health initiatives across all 4 sub-counties.',
    requirements: [
      'Bachelor of Medicine and Surgery (MBChB) or equivalent from a recognized institution',
      'Master’s degree in Public Health, Health Systems Management, or Medicine',
      'Minimum of 10 years experience in clinical practice and health management',
      'Valid registration with Kenya Medical Practitioners and Dentists Council (KMPDC)'
    ],
    positionsCount: 1,
    fileSize: '1.4 MB',
    viewsCount: 342,
    downloadsCount: 118,
    datePosted: '2026-07-20'
  },
  {
    id: 'vac-2',
    title: 'Agricultural Extension Officers',
    category: 'Vacancies',
    departmentId: 'dept-4',
    departmentIds: ['dept-4', 'dept-8'],
    deadline: '2026-08-15T17:00:00',
    type: 'Contract',
    referenceNo: 'TTC/CPSB/2026/02',
    description: 'Seeking energetic Agricultural Extension Officers to work closely with smallholder farming communities in Taveta, Mwatate, Voi, and Wundanyi to promote climate-smart agriculture and crop yield optimization.',
    requirements: [
      'Degree or Diploma in General Agriculture, Crop Science, or Agribusiness',
      'Minimum of 2 years field experience working with farmer cooperatives',
      'Valid motorcycle driving license (Class F/G) is an added advantage'
    ],
    positionsCount: 5,
    fileSize: '890 KB',
    viewsCount: 512,
    downloadsCount: 204,
    datePosted: '2026-07-22'
  },
  {
    id: 'vac-3',
    title: 'Shortlisted Candidates: Revenue Collection Officers',
    category: 'Shortlisting',
    departmentId: 'dept-2',
    departmentIds: ['dept-2'],
    deadline: '2026-08-10T17:00:00',
    type: 'Contract',
    referenceNo: 'TTC/CPSB/2026/03-SL',
    description: 'The County Public Service Board is pleased to publish the list of shortlisted candidates interviewed or scheduled for interview for Revenue Collection Officers under the Department of Finance and Economic Planning.',
    requirements: [
      'Shortlisted candidates must present original National ID card and Academic/Professional certificates',
      'Chapter Six clearance certificates (KRA, EACC, DCI Good Conduct, HELB)',
      'Interviews will take place at County Public Service Board offices, Wundanyi'
    ],
    positionsCount: 10,
    fileSize: '1.1 MB',
    viewsCount: 628,
    downloadsCount: 285,
    datePosted: '2026-07-18'
  },
  {
    id: 'vac-4',
    title: 'Senior Civil Engineer II (Infrastructure & Roads)',
    category: 'Vacancies',
    departmentId: 'dept-9',
    departmentIds: ['dept-9', 'dept-5'],
    deadline: '2026-08-28T17:00:00',
    type: 'Full-time',
    referenceNo: 'TTC/CPSB/2026/04',
    description: 'Oversee structural inspection, rural road grading, bridge construction, and public buildings engineering compliance in the Department of Public Works, Infrastructure and Transport.',
    requirements: [
      'Bachelor’s Degree in Civil Engineering from a recognized university',
      'Registered as a Professional Engineer with Engineers Board of Kenya (EBK)',
      'Proficiency in AutoCAD, Civil 3D, and structural analysis software'
    ],
    positionsCount: 2,
    fileSize: '1.6 MB',
    viewsCount: 289,
    downloadsCount: 94,
    datePosted: '2026-07-25'
  }
];

export const initialGovernorMessage = {
  id: 'gov-msg',
  name: 'H.E. Andrew Mwadime',
  title: 'Governor, Taita Taveta County',
  message: 'Welcome to the official portal of the County Government of Taita Taveta. We are committed to transparency, sustainable development, and service delivery to all our residents. Together, we can build a prosperous county for generations to come.',
  imageUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80'
};

export const initialEmergencyAlert = {
  enabled: true,
  title: 'HEAVY RAINFALL & FLASH FLOOD ADVISORY',
  message: 'The Meteorological Department issues a severe weather advisory for lower parts of Voi and Taveta sub-counties. Residents are advised to move to higher ground and contact the County Disaster Hotline at 0800 720 123.',
  type: 'danger' as const,
  linkUrl: '/news',
  linkText: 'View Safety Instructions'
};

export const initialHeroContent = {
  welcomeTag: 'Datoni ya Rika • Welcome to Taita Taveta',
  title: 'The Land of Endless Potential & Rich Heritage',
  titleColor: 'text-white' as const,
  subtitle: 'Official portal for the County Government of Taita Taveta. Access public services, discover investment opportunities, and explore our majestic tourist destinations.',
  slides: [
    'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1600&q=80',
    'https://images.unsplash.com/photo-1437622368342-7a3d73a34c8f?w=1600&q=80',
    'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1600&q=80'
  ],
  actionButtons: [
    { id: 'btn_1', label: 'Our Government', url: '/about', color: 'green' as const },
    { id: 'btn_2', label: 'Explore Tourism', url: '/tourism', color: 'orange' as const }
  ]
};

export const initialCountyBranding = {
  logoUrl: '',
  countyName: 'Taita Taveta',
  countyTagline: 'County Government',
  motto: 'Datoni ya Rika'
};

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-101',
    timestamp: '2026-07-27 13:42:10',
    userId: 'usr-1',
    userName: 'H.E. Admin Director',
    userRole: 'Super Admin',
    userEmail: 'admin@taitataveta.go.ke',
    action: 'SESSION_SWITCH',
    module: 'System',
    details: 'Switched active session to Super Admin account (H.E. Admin Director)',
    ipAddress: '197.232.88.14'
  },
  {
    id: 'log-102',
    timestamp: '2026-07-27 12:15:00',
    userId: 'usr-2',
    userName: 'Dr. Mercy Mwakio',
    userRole: 'Communication Officer',
    userEmail: 'health.comm@taitataveta.go.ke',
    action: 'CREATE',
    module: 'Vacancies',
    details: 'Published new career opportunity: Medical Officers & Specialist Doctors (Ref: TTC/CPSB/2026/01)',
    departmentId: 'dept-2',
    ipAddress: '197.232.90.41'
  },
  {
    id: 'log-103',
    timestamp: '2026-07-27 11:05:44',
    userId: 'usr-1',
    userName: 'H.E. Admin Director',
    userRole: 'Super Admin',
    userEmail: 'admin@taitataveta.go.ke',
    action: 'GLOBAL_SETTINGS_UPDATE',
    module: 'Emergency Alert',
    details: 'Activated emergency alert banner: HEAVY RAINFALL & FLASH FLOOD ADVISORY',
    ipAddress: '197.232.88.14'
  },
  {
    id: 'log-104',
    timestamp: '2026-07-26 16:45:12',
    userId: 'usr-3',
    userName: 'Eng. James Kilalo',
    userRole: 'Communication Officer',
    userEmail: 'agri.comm@taitataveta.go.ke',
    action: 'CREATE',
    module: 'News',
    details: 'Published press release: Launch of County Smallholder Irrigation & Banana Processing Plant in Taveta',
    departmentId: 'dept-4',
    ipAddress: '41.89.22.102'
  },
  {
    id: 'log-105',
    timestamp: '2026-07-26 14:20:00',
    userId: 'usr-1',
    userName: 'H.E. Admin Director',
    userRole: 'Super Admin',
    userEmail: 'admin@taitataveta.go.ke',
    action: 'PERMISSIONS_UPDATE',
    module: 'Users',
    details: 'Updated role permissions for Dr. Mercy Mwakio (Assigned to Department of Health Services)',
    ipAddress: '197.232.88.14'
  },
  {
    id: 'log-106',
    timestamp: '2026-07-25 10:30:15',
    userId: 'usr-2',
    userName: 'Dr. Mercy Mwakio',
    userRole: 'Communication Officer',
    userEmail: 'health.comm@taitataveta.go.ke',
    action: 'UPDATE',
    module: 'Events',
    details: 'Updated venue details for Taita Taveta Health Summit & Free Medical Camp 2026',
    departmentId: 'dept-2',
    ipAddress: '197.232.90.41'
  },
  {
    id: 'log-107',
    timestamp: '2026-07-24 09:12:33',
    userId: 'usr-1',
    userName: 'H.E. Admin Director',
    userRole: 'Super Admin',
    userEmail: 'admin@taitataveta.go.ke',
    action: 'SOFT_DELETE',
    module: 'Documents',
    details: 'Moved obsolete policy document "Taita Taveta Budget Draft FY 2024-2025" to trash bin',
    ipAddress: '197.232.88.14'
  }
];



