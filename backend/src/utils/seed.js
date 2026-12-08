const fs = require('fs');
const path = require('path');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Department = require('../models/Department');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const Notification = require('../models/Notification');
const SystemSetting = require('../models/SystemSetting');
const { UPLOAD_DIR } = require('../middleware/upload');

function createSampleSvgImages() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const samples = [
    {
      filename: 'sample-pothole-before.svg',
      bg: '#fee2e2',
      accent: '#dc2626',
      title: 'BEFORE REPAIR',
      subtitle: 'Deep Road Pothole - Sector 14 Junction',
    },
    {
      filename: 'sample-pothole-after.svg',
      bg: '#dcfce7',
      accent: '#16a34a',
      title: 'AFTER RESOLUTION',
      subtitle: 'Asphalt Resurfaced & Compacted',
    },
    {
      filename: 'sample-streetlight-before.svg',
      bg: '#fef3c7',
      accent: '#d97706',
      title: 'BEFORE REPAIR',
      subtitle: 'Malfunctioning Streetlight Pole #42',
    },
    {
      filename: 'sample-streetlight-after.svg',
      bg: '#dcfce7',
      accent: '#0d9488',
      title: 'AFTER RESOLUTION',
      subtitle: 'LED Fixture Replaced & Tested',
    },
    {
      filename: 'sample-garbage-before.svg',
      bg: '#ffedd5',
      accent: '#ea580c',
      title: 'REPORTED ISSUE',
      subtitle: 'Overflowing Municipal Waste Bin',
    },
    {
      filename: 'sample-water-before.svg',
      bg: '#dbeafe',
      accent: '#2563eb',
      title: 'REPORTED ISSUE',
      subtitle: 'Main Pipeline Water Leakage',
    },
  ];

  for (const s of samples) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
  <rect width="800" height="480" fill="${s.bg}" />
  <rect x="32" y="32" width="736" height="416" rx="18" fill="#ffffff" stroke="${s.accent}" stroke-width="4" />
  <rect x="64" y="64" width="240" height="42" rx="8" fill="${s.accent}" />
  <text x="184" y="92" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#ffffff" text-anchor="middle">${s.title}</text>
  <circle cx="400" cy="235" r="78" fill="${s.bg}" stroke="${s.accent}" stroke-width="5" />
  <path d="M370 235 L392 258 L434 212" fill="none" stroke="${s.accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
  <text x="400" y="360" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#0f172a" text-anchor="middle">${s.subtitle}</text>
  <text x="400" y="398" font-family="Arial, sans-serif" font-size="15" fill="#475569" text-anchor="middle">CivicConnect Verified Photographic Evidence</text>
</svg>`;
    fs.writeFileSync(path.join(UPLOAD_DIR, s.filename), svg, 'utf8');
  }
}

async function findOrCreateUser(userData) {
  const email = userData.email.toLowerCase().trim();
  const existing = await User.findOne({ email });
  if (existing) return existing;
  try {
    return await User.create({ ...userData, email });
  } catch (err) {
    if (err.code === 11000) {
      return User.findOne({ email });
    }
    throw err;
  }
}

async function seedDatabase({ clearExisting = false } = {}) {
  createSampleSvgImages();

  if (clearExisting) {
    await Promise.all([
      Feedback.deleteMany({}),
      Notification.deleteMany({}),
      Complaint.deleteMany({}),
      Category.deleteMany({}),
      Department.deleteMany({}),
      User.deleteMany({}),
      SystemSetting.deleteMany({}),
    ]);
  }

  await SystemSetting.getSettings();

  // 1. Departments
  const deptData = [
    {
      name: 'Public Works & Roads Department',
      code: 'PWRD',
      description: 'Maintains city roads, pavements, potholes, footpaths, and public civil infrastructure.',
      contactEmail: 'roads@civicconnect.gov',
      contactPhone: '+91-22-2401-1101',
      slaHours: 48,
    },
    {
      name: 'Solid Waste & Sanitation Department',
      code: 'SWSD',
      description: 'Manages daily garbage collection, street sweeping, and illegal waste dumping clearance.',
      contactEmail: 'sanitation@civicconnect.gov',
      contactPhone: '+91-22-2401-1102',
      slaHours: 24,
    },
    {
      name: 'Water Supply & Sewerage Board',
      code: 'WSSB',
      description: 'Handles water pipeline leaks, supply contamination, stormwater drainage, and sewage blocks.',
      contactEmail: 'water@civicconnect.gov',
      contactPhone: '+91-22-2401-1103',
      slaHours: 24,
    },
    {
      name: 'Electrical & Street Lighting Division',
      code: 'ESLD',
      description: 'Repairs streetlights, dark zones, electrical poles, and public illumination systems.',
      contactEmail: 'lighting@civicconnect.gov',
      contactPhone: '+91-22-2401-1104',
      slaHours: 36,
    },
    {
      name: 'Traffic Engineering & Parks Cell',
      code: 'TEPC',
      description: 'Operates traffic signals, road signage, municipal parks, playgrounds, and tree trimming.',
      contactEmail: 'trafficparks@civicconnect.gov',
      contactPhone: '+91-22-2401-1105',
      slaHours: 24,
    },
  ];

  const departments = [];
  for (const dept of deptData) {
    const doc = await Department.findOneAndUpdate(
      { code: dept.code },
      { $setOnInsert: dept },
      { upsert: true, new: true }
    );
    departments.push(doc);
  }
  const deptByCode = Object.fromEntries(departments.map((d) => [d.code, d]));

  // 2. Categories (9 core civic categories)
  const categoryPayloads = [
    {
      name: 'Road Damage & Potholes',
      description: 'Damaged road surfaces, potholes, broken sidewalks, and uneven pavement.',
      defaultDepartment: deptByCode.PWRD._id,
      defaultPriority: 'High',
      slaHours: 48,
      color: '#ef4444',
      icon: 'Construction',
    },
    {
      name: 'Garbage Accumulation',
      description: 'Overflowing bins, missed door-to-door collection, and uncollected street waste.',
      defaultDepartment: deptByCode.SWSD._id,
      defaultPriority: 'Medium',
      slaHours: 24,
      color: '#f97316',
      icon: 'Trash2',
    },
    {
      name: 'Water Leakage & Supply',
      description: 'Broken water mains, valve leaks, low pressure, or contaminated tap water.',
      defaultDepartment: deptByCode.WSSB._id,
      defaultPriority: 'High',
      slaHours: 24,
      color: '#3b82f6',
      icon: 'Droplets',
    },
    {
      name: 'Drainage & Sewage',
      description: 'Blocked stormwater drains, overflowing manholes, and sewage backups.',
      defaultDepartment: deptByCode.WSSB._id,
      defaultPriority: 'High',
      slaHours: 24,
      color: '#0ea5e9',
      icon: 'Waves',
    },
    {
      name: 'Broken Streetlights',
      description: 'Non-working street lamps, flickering poles, and unlit pedestrian pathways.',
      defaultDepartment: deptByCode.ESLD._id,
      defaultPriority: 'Medium',
      slaHours: 36,
      color: '#eab308',
      icon: 'Lightbulb',
    },
    {
      name: 'Traffic Signal Malfunction',
      description: 'Stuck, dark, or unsynchronized traffic lights at road intersections.',
      defaultDepartment: deptByCode.TEPC._id,
      defaultPriority: 'Critical',
      slaHours: 12,
      color: '#dc2626',
      icon: 'TrafficCone',
    },
    {
      name: 'Public Property Damage',
      description: 'Damaged bus shelters, benches, railings, public toilets, or civic signage.',
      defaultDepartment: deptByCode.PWRD._id,
      defaultPriority: 'Medium',
      slaHours: 72,
      color: '#8b5cf6',
      icon: 'Building2',
    },
    {
      name: 'Illegal Waste Dumping',
      description: 'Unauthorized dumping of construction debris, rubble, or hazardous waste.',
      defaultDepartment: deptByCode.SWSD._id,
      defaultPriority: 'High',
      slaHours: 24,
      color: '#b45309',
      icon: 'AlertTriangle',
    },
    {
      name: 'Park Maintenance',
      description: 'Overgrown lawns, broken playground equipment, and fallen tree branches in parks.',
      defaultDepartment: deptByCode.TEPC._id,
      defaultPriority: 'Low',
      slaHours: 96,
      color: '#10b981',
      icon: 'Trees',
    },
  ];

  const categories = [];
  for (const cat of categoryPayloads) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
    categories.push(doc);
  }

  // 3. Users (1 Admin, 5 Authorities, 4 Citizens)
  const admin = await findOrCreateUser({
    fullName: 'Dr. Arvind Deshmukh',
    email: 'admin@civicconnect.gov',
    password: 'Password123!',
    phone: '+91-98200-10001',
    role: 'admin',
    address: 'Municipal Headquarters, Fort, Mumbai',
    designation: 'Chief Municipal Commissioner',
  });

  const authoritySpecs = [
    {
      fullName: 'Rajesh Kulkarni',
      email: 'roads.officer@civicconnect.gov',
      phone: '+91-98200-20001',
      department: deptByCode.PWRD._id,
      designation: 'Executive Engineer (Roads)',
    },
    {
      fullName: 'Meera Nair',
      email: 'sanitation.officer@civicconnect.gov',
      phone: '+91-98200-20002',
      department: deptByCode.SWSD._id,
      designation: 'Chief Sanitation Inspector',
    },
    {
      fullName: 'Suresh Iyer',
      email: 'water.officer@civicconnect.gov',
      phone: '+91-98200-20003',
      department: deptByCode.WSSB._id,
      designation: 'Hydrology & Drainage Officer',
    },
    {
      fullName: 'Kavita Joshi',
      email: 'lighting.officer@civicconnect.gov',
      phone: '+91-98200-20004',
      department: deptByCode.ESLD._id,
      designation: 'Senior Electrical Engineer',
    },
    {
      fullName: 'Vikram Rathore',
      email: 'traffic.officer@civicconnect.gov',
      phone: '+91-98200-20005',
      department: deptByCode.TEPC._id,
      designation: 'Traffic & Parks Superintendent',
    },
  ];

  const authorities = [];
  for (const spec of authoritySpecs) {
    const authUser = await findOrCreateUser({
      ...spec,
      password: 'Password123!',
      role: 'authority',
      address: 'Municipal Zonal Office',
    });
    authorities.push(authUser);
    await Department.findByIdAndUpdate(spec.department, {
      $addToSet: { assignedAuthorities: authUser._id },
    });
  }

  const citizens = [];
  const citizenSpecs = [
    {
      fullName: 'Ananya Sharma',
      email: 'citizen@civicconnect.gov',
      phone: '+91-98200-30001',
      address: '402, Sea Breeze Apartments, Bandra West',
    },
    {
      fullName: 'Rohan Verma',
      email: 'rohan.verma@example.com',
      phone: '+91-98200-30002',
      address: '18, Green Park Society, Andheri East',
    },
    {
      fullName: 'Priya Menon',
      email: 'priya.menon@example.com',
      phone: '+91-98200-30003',
      address: '7B, Lakeview Residency, Powai',
    },
    {
      fullName: 'Siddharth Patil',
      email: 'siddharth.patil@example.com',
      phone: '+91-98200-30004',
      address: '210, Shivaji Nagar, Dadar West',
    },
  ];

  for (const cSpec of citizenSpecs) {
    citizens.push(
      await findOrCreateUser({
        ...cSpec,
        password: 'Password123!',
        role: 'citizen',
      })
    );
  }

  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000);
  const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000);

  // 4. Realistic Complaints across multiple months, statuses, and locations (Mumbai coordinates)
  const complaintPayloads = [
    {
      complaintId: 'CC-2026-1001A1',
      title: 'Deep pothole near Bandra Linking Road Junction',
      description: 'A large 3-foot wide pothole has developed near the pedestrian crossing causing sudden braking and two-wheeler skids during peak hours.',
      category: 'Road Damage & Potholes',
      location: { address: 'Linking Road, Near National College, Bandra West', ward: 'Ward H-West', landmark: 'Opposite Central Plaza' },
      coordinates: { lat: 19.0607, lng: 72.8362 },
      images: ['/uploads/sample-pothole-before.svg'],
      priority: 'High',
      status: 'Resolved',
      citizenId: citizens[0]._id,
      assignedDepartment: deptByCode.PWRD._id,
      assignedOfficer: authorities[0]._id,
      createdAt: daysAgo(18),
      resolvedDate: daysAgo(15),
      deadlineAt: daysAgo(17),
      resolutionDetails: {
        summary: 'Cold-mix and hot-asphalt patch completed, compacted with road roller, and surface markings restored.',
        beforeImages: ['/uploads/sample-pothole-before.svg'],
        afterImages: ['/uploads/sample-pothole-after.svg'],
        resolvedBy: authorities[0]._id,
        resolvedAt: daysAgo(15),
      },
      progressUpdates: [
        { status: 'Submitted', note: 'Complaint logged by citizen.', updatedBy: citizens[0]._id, updatedByName: citizens[0].fullName, updatedByRole: 'citizen', timestamp: daysAgo(18) },
        { status: 'Assigned', note: 'Assigned to Public Works & Roads Department.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: daysAgo(17) },
        { status: 'In Progress', note: 'Road maintenance crew dispatched with asphalt mixture.', updatedBy: authorities[0]._id, updatedByName: authorities[0].fullName, updatedByRole: 'authority', timestamp: daysAgo(16) },
        { status: 'Resolved', note: 'Pothole repaired and compacted. Photographic verification uploaded.', updatedBy: authorities[0]._id, updatedByName: authorities[0].fullName, updatedByRole: 'authority', timestamp: daysAgo(15) },
      ],
    },
    {
      complaintId: 'CC-2026-1002B2',
      title: 'Streetlights non-functional along Powai Lake Promenade',
      description: 'Six consecutive LED streetlights on the pedestrian walkway have been completely off for four nights, creating safety concerns.',
      category: 'Broken Streetlights',
      location: { address: 'Adi Shankaracharya Marg, Powai', ward: 'Ward S', landmark: 'Near Powai Garden Gate' },
      coordinates: { lat: 19.1245, lng: 72.9052 },
      images: ['/uploads/sample-streetlight-before.svg'],
      priority: 'Medium',
      status: 'Resolved',
      citizenId: citizens[2]._id,
      assignedDepartment: deptByCode.ESLD._id,
      assignedOfficer: authorities[3]._id,
      createdAt: daysAgo(12),
      resolvedDate: daysAgo(10),
      deadlineAt: daysAgo(9),
      resolutionDetails: {
        summary: 'Replaced damaged underground feeder cable and installed 4 new 90W LED luminaires.',
        beforeImages: ['/uploads/sample-streetlight-before.svg'],
        afterImages: ['/uploads/sample-streetlight-after.svg'],
        resolvedBy: authorities[3]._id,
        resolvedAt: daysAgo(10),
      },
      progressUpdates: [
        { status: 'Submitted', note: 'Complaint submitted.', updatedBy: citizens[2]._id, updatedByName: citizens[2].fullName, updatedByRole: 'citizen', timestamp: daysAgo(12) },
        { status: 'Assigned', note: 'Assigned to Electrical & Street Lighting Division.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: daysAgo(11) },
        { status: 'In Progress', note: 'Faulty feeder line isolated by electrical maintenance van.', updatedBy: authorities[3]._id, updatedByName: authorities[3].fullName, updatedByRole: 'authority', timestamp: daysAgo(11) },
        { status: 'Resolved', note: 'All 6 streetlights operational and tested after dusk.', updatedBy: authorities[3]._id, updatedByName: authorities[3].fullName, updatedByRole: 'authority', timestamp: daysAgo(10) },
      ],
    },
    {
      complaintId: 'CC-2026-1003C3',
      title: 'Main water pipeline burst flooding Dadar TT Circle',
      description: 'Clean potable water is gushing out of a cracked 12-inch supply line near the bus bay, wasting thousands of liters and flooding the lane.',
      category: 'Water Leakage & Supply',
      location: { address: 'Dr. B. Ambedkar Road, Dadar East', ward: 'Ward F-North', landmark: 'Dadar TT Circle' },
      coordinates: { lat: 19.0178, lng: 72.8478 },
      images: ['/uploads/sample-water-before.svg'],
      priority: 'Critical',
      status: 'In Progress',
      citizenId: citizens[3]._id,
      assignedDepartment: deptByCode.WSSB._id,
      assignedOfficer: authorities[2]._id,
      createdAt: hoursAgo(18),
      deadlineAt: hoursAgo(6),
      isOverdue: false,
      progressUpdates: [
        { status: 'Submitted', note: 'Emergency water leak reported.', updatedBy: citizens[3]._id, updatedByName: citizens[3].fullName, updatedByRole: 'citizen', timestamp: hoursAgo(18) },
        { status: 'Assigned', note: 'Urgently assigned to Water Supply & Sewerage Board.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: hoursAgo(16) },
        { status: 'In Progress', note: 'Valve shut down partially; excavation team clamping damaged collar.', updatedBy: authorities[2]._id, updatedByName: authorities[2].fullName, updatedByRole: 'authority', timestamp: hoursAgo(10) },
      ],
    },
    {
      complaintId: 'CC-2026-1004D4',
      title: 'Overflowing community garbage compactor bin',
      description: 'Municipal waste bin outside Green Park gate has not been cleared for 48 hours. Stray animals are scattering waste onto the road.',
      category: 'Garbage Accumulation',
      location: { address: 'Mahakali Caves Road, Andheri East', ward: 'Ward K-East', landmark: 'Green Park Bus Stop' },
      coordinates: { lat: 19.1197, lng: 72.8685 },
      images: ['/uploads/sample-garbage-before.svg'],
      priority: 'High',
      status: 'Assigned',
      citizenId: citizens[1]._id,
      assignedDepartment: deptByCode.SWSD._id,
      assignedOfficer: authorities[1]._id,
      createdAt: daysAgo(2),
      deadlineAt: daysAgo(1),
      progressUpdates: [
        { status: 'Submitted', note: 'Sanitation issue reported by resident.', updatedBy: citizens[1]._id, updatedByName: citizens[1].fullName, updatedByRole: 'citizen', timestamp: daysAgo(2) },
        { status: 'Assigned', note: 'Routed to Solid Waste & Sanitation Department.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: daysAgo(1) },
      ],
    },
    {
      complaintId: 'CC-2026-1005E5',
      title: 'Traffic signal stuck on red at Sion Hospital junction',
      description: 'Northbound traffic signal at Sion Circle has been frozen on red for over 40 minutes, creating severe gridlock for ambulances.',
      category: 'Traffic Signal Malfunction',
      location: { address: 'Sion Circle, Sion West', ward: 'Ward F-North', landmark: 'Outside Sion Hospital' },
      coordinates: { lat: 19.0402, lng: 72.8619 },
      images: [],
      priority: 'Critical',
      status: 'Submitted',
      citizenId: citizens[0]._id,
      createdAt: hoursAgo(3),
      deadlineAt: new Date(now + 9 * 60 * 60 * 1000),
      progressUpdates: [
        { status: 'Submitted', note: 'Critical signal malfunction logged.', updatedBy: citizens[0]._id, updatedByName: citizens[0].fullName, updatedByRole: 'citizen', timestamp: hoursAgo(3) },
      ],
    },
    {
      complaintId: 'CC-2026-1006F6',
      title: 'Clogged stormwater drain causing waterlogging near Station',
      description: 'Plastic debris and silt have completely blocked the roadside drainage grating, leading to knee-deep stagnant water.',
      category: 'Drainage & Sewage',
      location: { address: 'SV Road, Santacruz West', ward: 'Ward H-West', landmark: 'Near Station West Exit' },
      coordinates: { lat: 19.0825, lng: 72.8407 },
      images: [],
      priority: 'High',
      status: 'Under Review',
      citizenId: citizens[0]._id,
      createdAt: hoursAgo(14),
      deadlineAt: new Date(now + 10 * 60 * 60 * 1000),
      progressUpdates: [
        { status: 'Submitted', note: 'Drainage blockage submitted.', updatedBy: citizens[0]._id, updatedByName: citizens[0].fullName, updatedByRole: 'citizen', timestamp: hoursAgo(14) },
        { status: 'Under Review', note: 'Admin reviewing ward jurisdiction for dispatch.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: hoursAgo(11) },
      ],
    },
    {
      complaintId: 'CC-2026-1007G7',
      title: 'Illegal construction debris dumped on vacant municipal plot',
      description: 'Two truckloads of concrete rubble and broken tiles were dumped overnight beside the jogging track.',
      category: 'Illegal Waste Dumping',
      location: { address: 'Carter Road Promenade, Bandra West', ward: 'Ward H-West', landmark: 'Near Amphitheatre' },
      coordinates: { lat: 19.0679, lng: 72.8224 },
      images: ['/uploads/sample-garbage-before.svg'],
      priority: 'High',
      status: 'In Progress',
      citizenId: citizens[1]._id,
      assignedDepartment: deptByCode.SWSD._id,
      assignedOfficer: authorities[1]._id,
      createdAt: daysAgo(4),
      deadlineAt: daysAgo(2),
      progressUpdates: [
        { status: 'Submitted', note: 'Reported illegal dumping.', updatedBy: citizens[1]._id, updatedByName: citizens[1].fullName, updatedByRole: 'citizen', timestamp: daysAgo(4) },
        { status: 'Assigned', note: 'Assigned to SWSD cleanup squad.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: daysAgo(3) },
        { status: 'In Progress', note: 'JCB loader scheduled for debris clearance.', updatedBy: authorities[1]._id, updatedByName: authorities[1].fullName, updatedByRole: 'authority', timestamp: daysAgo(2) },
      ],
    },
    {
      complaintId: 'CC-2026-1008H8',
      title: 'Damaged children swing and broken fence in Shivaji Park',
      description: 'One swing chain snapped and the perimeter iron railing has sharp rusted edges near the children play area.',
      category: 'Park Maintenance',
      location: { address: 'Shivaji Park Grounds, Dadar West', ward: 'Ward G-North', landmark: 'Children Play Zone' },
      coordinates: { lat: 19.0273, lng: 72.8389 },
      images: [],
      priority: 'Medium',
      status: 'Reopened',
      citizenId: citizens[3]._id,
      assignedDepartment: deptByCode.TEPC._id,
      assignedOfficer: authorities[4]._id,
      createdAt: daysAgo(20),
      deadlineAt: new Date(now + 36 * 60 * 60 * 1000),
      reopenHistory: [
        { reason: 'The swing seat was reattached but the rusted railing edge was left unwelded.', reopenedBy: citizens[3]._id, reopenedAt: daysAgo(1) },
      ],
      progressUpdates: [
        { status: 'Submitted', note: 'Park safety hazard reported.', updatedBy: citizens[3]._id, updatedByName: citizens[3].fullName, updatedByRole: 'citizen', timestamp: daysAgo(20) },
        { status: 'Assigned', note: 'Assigned to Traffic & Parks Cell.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: daysAgo(19) },
        { status: 'Resolved', note: 'Swing repaired.', updatedBy: authorities[4]._id, updatedByName: authorities[4].fullName, updatedByRole: 'authority', timestamp: daysAgo(16) },
        { status: 'Reopened', note: 'Reopened by citizen: Rusted railing edge still poses injury risk.', updatedBy: citizens[3]._id, updatedByName: citizens[3].fullName, updatedByRole: 'citizen', timestamp: daysAgo(1) },
      ],
    },
    {
      complaintId: 'CC-2026-1009J9',
      title: 'Shattered glass panel at Worli Sea Face bus shelter',
      description: 'The tempered glass side panel of the bus stop shelter was vandalized last night leaving glass shards on the bench.',
      category: 'Public Property Damage',
      location: { address: 'Khan Abdul Gaffar Khan Road, Worli', ward: 'Ward G-South', landmark: 'Worli Dairy Bus Stop' },
      coordinates: { lat: 19.0096, lng: 72.8156 },
      images: [],
      priority: 'Medium',
      status: 'Resolved',
      citizenId: citizens[2]._id,
      assignedDepartment: deptByCode.PWRD._id,
      assignedOfficer: authorities[0]._id,
      createdAt: daysAgo(35),
      resolvedDate: daysAgo(32),
      deadlineAt: daysAgo(32),
      resolutionDetails: {
        summary: 'Broken glass cleared safely and replaced with reinforced polycarbonate panel.',
        beforeImages: [],
        afterImages: ['/uploads/sample-pothole-after.svg'],
        resolvedBy: authorities[0]._id,
        resolvedAt: daysAgo(32),
      },
      progressUpdates: [
        { status: 'Submitted', note: 'Vandalism reported.', updatedBy: citizens[2]._id, updatedByName: citizens[2].fullName, updatedByRole: 'citizen', timestamp: daysAgo(35) },
        { status: 'Assigned', note: 'Assigned to PWRD.', updatedBy: admin._id, updatedByName: admin.fullName, updatedByRole: 'admin', timestamp: daysAgo(34) },
        { status: 'Resolved', note: 'Shelter restored and cleaned.', updatedBy: authorities[0]._id, updatedByName: authorities[0].fullName, updatedByRole: 'authority', timestamp: daysAgo(32) },
      ],
    },
    {
      complaintId: 'CC-2026-1010K0',
      title: 'Road cave-in near Lower Parel flyover ramp',
      description: 'Asphalt surface has sunk by 6 inches around a utility trench near the southbound ramp.',
      category: 'Road Damage & Potholes',
      location: { address: 'Senapati Bapat Marg, Lower Parel', ward: 'Ward G-South', landmark: 'Near Peninsula Corporate Park' },
      coordinates: { lat: 19.0012, lng: 72.8305 },
      images: ['/uploads/sample-pothole-before.svg'],
      priority: 'High',
      status: 'Resolved',
      citizenId: citizens[1]._id,
      assignedDepartment: deptByCode.PWRD._id,
      assignedOfficer: authorities[0]._id,
      createdAt: daysAgo(52),
      resolvedDate: daysAgo(49),
      deadlineAt: daysAgo(50),
      resolutionDetails: {
        summary: 'Sub-base filled with wet-mix macadam and resurfaced.',
        beforeImages: ['/uploads/sample-pothole-before.svg'],
        afterImages: ['/uploads/sample-pothole-after.svg'],
        resolvedBy: authorities[0]._id,
        resolvedAt: daysAgo(49),
      },
      progressUpdates: [
        { status: 'Submitted', note: 'Reported road cave-in.', updatedBy: citizens[1]._id, updatedByName: citizens[1].fullName, updatedByRole: 'citizen', timestamp: daysAgo(52) },
        { status: 'Resolved', note: 'Trench restored.', updatedBy: authorities[0]._id, updatedByName: authorities[0].fullName, updatedByRole: 'authority', timestamp: daysAgo(49) },
      ],
    },
  ];

  const createdComplaints = [];
  for (const payload of complaintPayloads) {
    const doc = await Complaint.findOneAndUpdate(
      { complaintId: payload.complaintId },
      { $setOnInsert: payload },
      { upsert: true, new: true }
    );
    createdComplaints.push(doc);
  }

  // 5. Feedback for resolved complaints
  const feedbackPayloads = [
    {
      complaintId: createdComplaints[0]._id,
      citizenId: citizens[0]._id,
      rating: 5,
      comments: 'Prompt response from the roads crew! The patching is smooth and well-marked.',
    },
    {
      complaintId: createdComplaints[1]._id,
      citizenId: citizens[2]._id,
      rating: 4,
      comments: 'All lights are working brightly again. Took two days which was reasonable.',
    },
    {
      complaintId: createdComplaints[8]._id,
      citizenId: citizens[2]._id,
      rating: 5,
      comments: 'Glass shards were cleared the very next morning. Great civic service.',
    },
  ];
  for (const fb of feedbackPayloads) {
    await Feedback.findOneAndUpdate(
      { complaintId: fb.complaintId },
      { $setOnInsert: fb },
      { upsert: true, new: true }
    );
  }

  // 6. Notifications
  const notificationPayloads = [
    {
      userId: citizens[0]._id,
      type: 'resolution',
      complaintId: createdComplaints[0]._id,
      complaintCode: createdComplaints[0].complaintId,
      message: 'Your complaint CC-2026-1001A1 has been marked Resolved with before-and-after photo evidence.',
      readStatus: true,
    },
    {
      userId: citizens[0]._id,
      type: 'status_update',
      complaintId: createdComplaints[5]._id,
      complaintCode: createdComplaints[5].complaintId,
      message: 'Complaint CC-2026-1006F6 status changed to "Under Review".',
      readStatus: false,
    },
    {
      userId: authorities[0]._id,
      type: 'assignment',
      complaintId: createdComplaints[0]._id,
      complaintCode: createdComplaints[0].complaintId,
      message: 'Assigned complaint CC-2026-1001A1 to Public Works & Roads Department.',
      readStatus: true,
    },
    {
      userId: authorities[1]._id,
      type: 'assignment',
      complaintId: createdComplaints[3]._id,
      complaintCode: createdComplaints[3].complaintId,
      message: 'New complaint CC-2026-1004D4 assigned to Solid Waste & Sanitation Department.',
      readStatus: false,
    },
    {
      userId: admin._id,
      type: 'submission',
      complaintId: createdComplaints[4]._id,
      complaintCode: createdComplaints[4].complaintId,
      message: 'New Critical priority complaint CC-2026-1005E5 reported in Traffic Signal Malfunction.',
      readStatus: false,
    },
  ];
  for (const notif of notificationPayloads) {
    await Notification.findOneAndUpdate(
      { userId: notif.userId, complaintCode: notif.complaintCode, type: notif.type },
      { $setOnInsert: notif },
      { upsert: true, new: true }
    );
  }

  console.log(`Seeded ${departments.length} departments, ${categories.length} categories, ${createdComplaints.length} complaints, and demo accounts.`);
}

async function ensureSeededIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log('Empty database detected. Seeding initial CivicConnect dataset...');
    await seedDatabase({ clearExisting: false });
  }
}

if (require.main === module) {
  (async () => {
    try {
      const shouldReset = process.argv.includes('--reset');
      await connectDB();
      await seedDatabase({ clearExisting: shouldReset });
      await disconnectDB();
      console.log('Database seeding completed successfully.');
      process.exit(0);
    } catch (err) {
      console.error('Seeding failed:', err);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase, ensureSeededIfEmpty, createSampleSvgImages };
