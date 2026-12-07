/**
 * NAGARSETU AI - UNIFIED REACTIVE GOVERNANCE STORE (IMC)
 *
 * Provides realistic, role-synchronized Ichalkaranji Municipal Corporation (IMC)
 * civic data and persistent state transitions in localStorage whenever the REST API
 * backend is unavailable (e.g., GitHub Pages static deployment or offline demo).
 *
 * Every mutation (Citizen submit -> AI Route -> Work Order Dispatch -> Worker Complete
 * -> Supervisor Verify -> Citizen Close/Reopen -> Escalation) updates all connected views:
 * Citizen Portal, Ward Member/Officer, Controller, Department, Worker, SLA, Analytics, and Audit Log.
 */

import { DEFAULT_MUNICIPALITIES } from '../../config/defaultMunicipalities.js';

const STORAGE_KEY = 'nagarsetu_imc_live_store_v1';
const IMC = DEFAULT_MUNICIPALITIES[0];

const WARDS = IMC.wards.map((w) => ({
  _id: w.id,
  id: w.id,
  number: w.number,
  code: `PRABHAG-${String(w.number).padStart(2, '0')}`,
  name: w.name,
  coords: w.coords,
}));

const DEPARTMENTS = IMC.departments.map((d) => ({
  _id: d.id,
  id: d.id,
  code: d.code,
  name: d.name,
  headName: d.head,
}));

function resolveDepartment(deptInput, category = '') {
  if (deptInput && typeof deptInput === 'object' && deptInput.name) return deptInput;
  const byId = DEPARTMENTS.find((d) => d._id === deptInput || d.code === deptInput);
  if (byId) return byId;

  const catLower = (category || '').toLowerCase();
  if (catLower.includes('water') || catLower.includes('drain') || catLower.includes('sewage')) {
    return DEPARTMENTS[1]; // WATER
  }
  if (catLower.includes('waste') || catLower.includes('garbage')) {
    return DEPARTMENTS[2]; // WASTE
  }
  if (catLower.includes('elect') || catLower.includes('light')) {
    return DEPARTMENTS[3]; // ELEC
  }
  if (catLower.includes('health') || catLower.includes('sanit')) {
    return DEPARTMENTS[4]; // HEALTH
  }
  if (catLower.includes('fire') || catLower.includes('safety')) {
    return DEPARTMENTS[5]; // FIRE
  }
  return DEPARTMENTS[0]; // ROAD
}

function resolveWard(wardInput, coordinates) {
  if (Array.isArray(coordinates) && coordinates.length === 2) {
    const [lng, lat] = coordinates;
    let nearest = WARDS[0];
    let minDist = Infinity;
    for (const w of WARDS) {
      if (w.coords && w.coords.length === 2) {
        const d = Math.hypot(lat - w.coords[0], lng - w.coords[1]);
        if (d < minDist) {
          minDist = d;
          nearest = w;
        }
      }
    }
    return nearest;
  }
  if (wardInput && typeof wardInput === 'object' && wardInput.name) return wardInput;
  const found = WARDS.find((w) => w._id === wardInput || w.code === wardInput || String(w.number) === String(wardInput));
  return found || WARDS[3]; // Default Prabhag 4: Station Road & Vikas Nagar
}

function getActorUser() {
  try {
    const raw = localStorage.getItem('nagarsetu_active_actor');
    if (raw) return JSON.parse(raw);
  } catch {}
  return { _id: 'user-ctrl', name: 'Rohan Deshmukh (Controller)', role: 'NAGARSETU_CONTROLLER' };
}

function hoursAgo(h) {
  return new Date(Date.now() - h * 3600000).toISOString();
}

function hoursFromNow(h) {
  return new Date(Date.now() + h * 3600000).toISOString();
}

function createInitialState() {
  const complaints = [
    {
      _id: 'cmp-144',
      complaintId: 'NGS-2026-000144',
      title: 'Panchganga Rising Main Valve Leakage near Water Works',
      description: 'High-pressure clean water leaking continuously from main distribution sluice valve near Panchganga Intake approach road, flooding pedestrian lane.',
      category: 'Water Supply & Contamination',
      wardId: WARDS[5], // Prabhag 6
      departmentId: DEPARTMENTS[1], // WATER
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4485, 16.6854], address: 'Panchganga Intake Well Road, Prabhag 6, Ichalkaranji', area: 'Panchganga Riverfront' },
      priority: 'P1',
      severity: 'CRITICAL',
      status: 'SUBMITTED',
      sla: { targetHours: 4, deadline: hoursFromNow(1.5), state: 'AT_RISK' },
      aiAnalysis: { classification: 'Water Supply & Contamination', confidence: 0.97, severity: 'CRITICAL', priority: 'P1' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(2.5), note: 'Citizen submitted urgent water leakage report with geotagged photo.' },
      ],
      createdAt: hoursAgo(2.5),
    },
    {
      _id: 'cmp-143',
      complaintId: 'NGS-2026-000143',
      title: 'Deep Asphalt Pothole Cluster outside DKTE College Gate',
      description: 'Three deep potholes formed after heavy rainfall along Janata Chowk to DKTE Campus transit stretch causing two-wheeler skids.',
      category: 'Road Damage & Potholes',
      wardId: WARDS[1], // Prabhag 2
      departmentId: DEPARTMENTS[0], // ROAD
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4650, 16.7020], address: 'Janata Chowk - DKTE Campus Road, Prabhag 2, Ichalkaranji', area: 'Central Commercial' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'SUBMITTED',
      sla: { targetHours: 24, deadline: hoursFromNow(20), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Road Damage & Potholes', confidence: 0.94, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(4), note: 'Reported via Citizen Portal with spatial map pin.' },
      ],
      createdAt: hoursAgo(4),
    },
    {
      _id: 'cmp-142',
      complaintId: 'NGS-2026-000142',
      title: 'Uncollected Loom Textile Refuse Pile at Kabnur Link Road',
      description: 'Sizing cotton waste and domestic garbage overflowing secondary transfer container near Kabnur Naka corridor.',
      category: 'Garbage & Solid Waste Pileup',
      wardId: WARDS[6], // Prabhag 7
      departmentId: DEPARTMENTS[2], // WASTE
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4550, 16.7180], address: 'Kabnur Link Road, Korochi Naka, Prabhag 7, Ichalkaranji', area: 'Powerloom Industrial' },
      priority: 'P3',
      severity: 'MEDIUM',
      status: 'SUBMITTED',
      sla: { targetHours: 48, deadline: hoursFromNow(36), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Garbage & Solid Waste Pileup', confidence: 0.92, severity: 'MEDIUM', priority: 'P3' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(12), note: 'Citizen submitted solid waste accumulation grievance.' },
      ],
      createdAt: hoursAgo(12),
    },
    {
      _id: 'cmp-141',
      complaintId: 'NGS-2026-000141',
      title: 'Stormwater Drain Silt Overflow near Rajwada Chowk',
      description: 'Blocked roadside drainage chamber causing stagnant greywater backflow near Kapad Market entrance.',
      category: 'Drainage Overflow & Silt',
      wardId: WARDS[0], // Prabhag 1
      departmentId: DEPARTMENTS[1], // WATER
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4620, 16.6985], address: 'Rajwada & Kapad Market, Prabhag 1, Ichalkaranji', area: 'Central Commercial' },
      priority: 'P1',
      severity: 'CRITICAL',
      status: 'ROUTED',
      sla: { targetHours: 6, deadline: hoursFromNow(1.8), state: 'AT_RISK' },
      aiAnalysis: { classification: 'Drainage Overflow & Silt', confidence: 0.96, severity: 'CRITICAL', priority: 'P1' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(4.2), note: 'Citizen reported drainage blockage.' },
        { status: 'ROUTED', timestamp: hoursAgo(3.8), note: 'Controller accepted AI routing to Water & Drainage Cell.' },
      ],
      createdAt: hoursAgo(4.2),
    },
    {
      _id: 'cmp-140',
      complaintId: 'NGS-2026-000140',
      title: 'Feeder Pillar Fault & 8 Dark Streetlights on Station Road',
      description: 'Entire stretch beside Guru Talkies & Vikas Nagar Municipal HQ is unlit since yesterday evening.',
      category: 'Streetlight Outage & Cabling',
      wardId: WARDS[3], // Prabhag 4
      departmentId: DEPARTMENTS[3], // ELEC
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4578, 16.6992], address: 'Station Road, Vikas Nagar, Prabhag 4, Ichalkaranji', area: 'Central Commercial' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'ROUTED',
      sla: { targetHours: 24, deadline: hoursFromNow(14), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Streetlight Outage & Cabling', confidence: 0.93, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(10), note: 'Citizen submitted dark corridor report.' },
        { status: 'ROUTED', timestamp: hoursAgo(9.5), note: 'Routed to Electrical & Streetlighting Cell.' },
      ],
      createdAt: hoursAgo(10),
    },
    {
      _id: 'cmp-139',
      complaintId: 'NGS-2026-000139',
      title: 'Damaged Cast-Iron Manhole Cover at Janata Chowk Bus Stop',
      description: 'Cracked manhole slab creating severe hazard for commuters and school buses.',
      category: 'Road Damage & Potholes',
      wardId: WARDS[1], // Prabhag 2
      departmentId: DEPARTMENTS[0], // ROAD
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4642, 16.7012], address: 'Janata Chowk Bus Stand, Prabhag 2, Ichalkaranji', area: 'Central Commercial' },
      priority: 'P1',
      severity: 'CRITICAL',
      status: 'ASSIGNED',
      workOrderId: 'wo-091',
      sla: { targetHours: 4, deadline: hoursFromNow(1.2), state: 'AT_RISK' },
      aiAnalysis: { classification: 'Road Damage & Potholes', confidence: 0.95, severity: 'CRITICAL', priority: 'P1' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(2.8), note: 'Citizen filed urgent safety hazard.' },
        { status: 'ROUTED', timestamp: hoursAgo(2.5), note: 'AI routing confirmed to Road Maintenance.' },
        { status: 'ASSIGNED', timestamp: hoursAgo(2.0), note: 'Work Order WO-2026-000091 assigned to Santosh Pawar.' },
      ],
      createdAt: hoursAgo(2.8),
    },
    {
      _id: 'cmp-138',
      complaintId: 'NGS-2026-000138',
      title: 'Low Water Pressure & Turbid Supply in Shahapur Main Lane',
      description: 'Morning water supply arrived muddy with foul odor across 18 households in Shahapur.',
      category: 'Water Supply & Contamination',
      wardId: WARDS[2], // Prabhag 3
      departmentId: DEPARTMENTS[1], // WATER
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4520, 16.6940], address: 'Shahapur Main Corridor, Prabhag 3, Ichalkaranji', area: 'North & East Residential' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'IN_PROGRESS',
      workOrderId: 'wo-090',
      sla: { targetHours: 24, deadline: hoursFromNow(11), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Water Supply & Contamination', confidence: 0.98, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(13), note: 'Water quality complaint logged.' },
        { status: 'ROUTED', timestamp: hoursAgo(12), note: 'Routed to Water Supply Cell.' },
        { status: 'ASSIGNED', timestamp: hoursAgo(11), note: 'Work Order WO-2026-000090 issued.' },
        { status: 'IN_PROGRESS', timestamp: hoursAgo(4), note: 'Field crew flushing distribution line and testing turbidity.' },
      ],
      createdAt: hoursAgo(13),
    },
    {
      _id: 'cmp-137',
      complaintId: 'NGS-2026-000137',
      title: 'High-Mast Floodlight Pole Relay Failure at Powerloom Estate',
      description: 'Night-shift textile workers facing dark junction at Powerloom Industrial Cluster Gate 2.',
      category: 'Streetlight Outage & Cabling',
      wardId: WARDS[4], // Prabhag 5
      departmentId: DEPARTMENTS[3], // ELEC
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4710, 16.7110], address: 'Powerloom Weaving Estate Gate 2, Prabhag 5, Ichalkaranji', area: 'Powerloom Industrial' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'IN_PROGRESS',
      workOrderId: 'wo-089',
      sla: { targetHours: 24, deadline: hoursFromNow(9), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Streetlight Outage & Cabling', confidence: 0.91, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(15), note: 'Reported high-mast outage.' },
        { status: 'ASSIGNED', timestamp: hoursAgo(12), note: 'WO-2026-000089 dispatched to Electrical Team.' },
        { status: 'IN_PROGRESS', timestamp: hoursAgo(3), note: 'Contactor coil replacement underway.' },
      ],
      createdAt: hoursAgo(15),
    },
    {
      _id: 'cmp-136',
      complaintId: 'NGS-2026-000136',
      title: 'Subsurface Valve Leak Repair near IGM Civil Hospital Gate',
      description: 'Water valve pit repaired and cold-mix tarmac restored by Rapid Response Crew.',
      category: 'Water Supply & Contamination',
      wardId: WARDS[7], // Prabhag 8
      departmentId: DEPARTMENTS[1], // WATER
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4590, 16.7050], address: 'IGM Hospital Main Gate, Subhash Nagar, Prabhag 8', area: 'Central Commercial' },
      priority: 'P1',
      severity: 'CRITICAL',
      status: 'AWAITING_VERIFICATION',
      workOrderId: 'wo-088',
      sla: { targetHours: 6, deadline: hoursFromNow(0.8), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Water Supply & Contamination', confidence: 0.96, severity: 'CRITICAL', priority: 'P1' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(5.2), note: 'Hospital gate water burst reported.' },
        { status: 'ASSIGNED', timestamp: hoursAgo(4.5), note: 'WO-2026-000088 issued.' },
        { status: 'IN_PROGRESS', timestamp: hoursAgo(3.0), note: 'Field team isolated valve and replaced gasket.' },
        { status: 'AWAITING_VERIFICATION', timestamp: hoursAgo(0.6), note: 'Worker uploaded before/after GPS photos. Pending Supervisor inspection.' },
      ],
      createdAt: hoursAgo(5.2),
    },
    {
      _id: 'cmp-135',
      complaintId: 'NGS-2026-000135',
      title: 'Paver Block Footpath Resurfacing at Vikram Nagar Cross',
      description: 'Sunken interlocking paver blocks near school crossing leveled and compacted.',
      category: 'Road Damage & Potholes',
      wardId: WARDS[9], // Prabhag 10
      departmentId: DEPARTMENTS[0], // ROAD
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4630, 16.7080], address: 'Vikram Nagar & Thorat Chowk, Prabhag 10, Ichalkaranji', area: 'North & East Residential' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'AWAITING_VERIFICATION',
      workOrderId: 'wo-087',
      sla: { targetHours: 24, deadline: hoursFromNow(6), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Road Damage & Potholes', confidence: 0.93, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(18), note: 'Citizen submitted uneven footpath issue.' },
        { status: 'IN_PROGRESS', timestamp: hoursAgo(8), note: 'Sand bed leveling and paver resetting started.' },
        { status: 'AWAITING_VERIFICATION', timestamp: hoursAgo(1), note: 'Worker Santosh Pawar uploaded completion evidence.' },
      ],
      createdAt: hoursAgo(18),
    },
    {
      _id: 'cmp-134',
      complaintId: 'NGS-2026-000134',
      title: 'LED Streetlights Restored along Awade Nagar Main Lane',
      description: 'Replaced 4 faulty 90W LED luminaires and overhead armoured service cable.',
      category: 'Streetlight Outage & Cabling',
      wardId: WARDS[8], // Prabhag 9
      departmentId: DEPARTMENTS[3], // ELEC
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4690, 16.6920], address: 'Awade Nagar Main Lane, Prabhag 9, Ichalkaranji', area: 'North & East Residential' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'AWAITING_CITIZEN_VERIFICATION',
      workOrderId: 'wo-086',
      sla: { targetHours: 24, deadline: hoursFromNow(10), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Streetlight Outage & Cabling', confidence: 0.95, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(20), note: 'Citizen reported dark residential lane.' },
        { status: 'ASSIGNED', timestamp: hoursAgo(18), note: 'Work Order WO-2026-000086 assigned.' },
        { status: 'IN_PROGRESS', timestamp: hoursAgo(14), note: 'Electrical team replaced luminaires.' },
        { status: 'AWAITING_CITIZEN_VERIFICATION', timestamp: hoursAgo(2), note: 'Supervisor Sunil Shinde approved completion photos. Ready for citizen sign-off.' },
      ],
      createdAt: hoursAgo(20),
    },
    {
      _id: 'cmp-133',
      complaintId: 'NGS-2026-000133',
      title: 'Open Sewage Chamber Backflow at Ring Road Industrial Sector',
      description: 'Blocked industrial effluent chamber overflowing onto Ring Road Ganesh Nagar service lane — SLA Breached.',
      category: 'Drainage Overflow & Silt',
      wardId: WARDS[10], // Prabhag 11
      departmentId: DEPARTMENTS[1], // WATER
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4680, 16.7140], address: 'Ring Road Industrial Sector, Prabhag 11, Ichalkaranji', area: 'Powerloom Industrial' },
      priority: 'P1',
      severity: 'CRITICAL',
      status: 'ESCALATED',
      sla: { targetHours: 4, deadline: hoursAgo(3), state: 'BREACHED' },
      aiAnalysis: { classification: 'Drainage Overflow & Silt', confidence: 0.97, severity: 'CRITICAL', priority: 'P1' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(7), note: 'Critical sewage overflow reported.' },
        { status: 'ROUTED', timestamp: hoursAgo(6), note: 'Routed to Water & Drainage Department.' },
        { status: 'ESCALATED', timestamp: hoursAgo(3), note: 'Auto-escalated to Level 3 after 4h SLA breach.' },
      ],
      createdAt: hoursAgo(7),
    },
    {
      _id: 'cmp-132',
      complaintId: 'NGS-2026-000132',
      title: 'Missed Compactor Pickup at Thorat Chowk Commercial Row',
      description: 'Morning waste compactor skipped lane due to road digging — SLA Breached.',
      category: 'Garbage & Solid Waste Pileup',
      wardId: WARDS[9], // Prabhag 10
      departmentId: DEPARTMENTS[2], // WASTE
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4622, 16.7072], address: 'Thorat Chowk, Prabhag 10, Ichalkaranji', area: 'North & East Residential' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'ESCALATED',
      sla: { targetHours: 24, deadline: hoursAgo(2), state: 'BREACHED' },
      aiAnalysis: { classification: 'Garbage & Solid Waste Pileup', confidence: 0.91, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(26), note: 'Missed waste pickup reported.' },
        { status: 'ESCALATED', timestamp: hoursAgo(2), note: 'Escalated to Chief Sanitary Inspector.' },
      ],
      createdAt: hoursAgo(26),
    },
    {
      _id: 'cmp-131',
      complaintId: 'NGS-2026-000131',
      title: 'Fallen Banyan Branch Cleared on Chandur Road',
      description: 'Obstructing tree branch sawn, cleared, and verified by both supervisor and citizen.',
      category: 'Fallen Tree / Dangerous Branch',
      wardId: WARDS[11], // Prabhag 12
      departmentId: DEPARTMENTS[0], // ROAD
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: 'user-cit', name: 'Ananya Sharma', email: 'citizen@nagarsetu.demo' },
      location: { type: 'Point', coordinates: [74.4610, 16.6890], address: 'Chandur Road, Shahu Putala, Prabhag 12, Ichalkaranji', area: 'Panchganga Riverfront' },
      priority: 'P2',
      severity: 'HIGH',
      status: 'CLOSED',
      workOrderId: 'wo-085',
      sla: { targetHours: 12, deadline: hoursAgo(12), state: 'ON_TRACK' },
      aiAnalysis: { classification: 'Fallen Tree / Dangerous Branch', confidence: 0.96, severity: 'HIGH', priority: 'P2' },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: hoursAgo(32), note: 'Citizen reported fallen branch blocking lane.' },
        { status: 'ASSIGNED', timestamp: hoursAgo(30), note: 'WO-2026-000085 dispatched.' },
        { status: 'AWAITING_CITIZEN_VERIFICATION', timestamp: hoursAgo(24), note: 'Supervisor approved clearance photos.' },
        { status: 'CLOSED', timestamp: hoursAgo(22), note: 'Citizen confirmed issue resolved. Case closed.' },
      ],
      createdAt: hoursAgo(32),
    },
  ];

  const workOrders = [
    {
      _id: 'wo-091',
      workOrderId: 'WO-2026-000091',
      complaintId: complaints[5],
      municipalityId: IMC.id,
      wardId: WARDS[1],
      departmentId: DEPARTMENTS[0],
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Rapid Civil Response Alpha',
      title: 'Replace Broken Manhole Slab at Janata Chowk Bus Stop',
      instructions: 'Barricade pit immediately, install heavy-duty RCC manhole frame & cover, upload GPS photos.',
      priority: 'P1',
      status: 'ASSIGNED',
      verificationStatus: 'NONE',
      dueAt: hoursFromNow(1.2),
      createdAt: hoursAgo(2),
    },
    {
      _id: 'wo-090',
      workOrderId: 'WO-2026-000090',
      complaintId: complaints[6],
      municipalityId: IMC.id,
      wardId: WARDS[2],
      departmentId: DEPARTMENTS[1],
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Water Quality & Pipeline Squad',
      title: 'Flush Distribution Main & Check Residual Chlorine in Shahapur',
      instructions: 'Open scour valve at Shahapur corridor, check joint seepage, verify clear water turbidity.',
      priority: 'P2',
      status: 'IN_PROGRESS',
      verificationStatus: 'NONE',
      dueAt: hoursFromNow(11),
      createdAt: hoursAgo(11),
      startedAt: hoursAgo(4),
    },
    {
      _id: 'wo-089',
      workOrderId: 'WO-2026-000089',
      complaintId: complaints[7],
      municipalityId: IMC.id,
      wardId: WARDS[4],
      departmentId: DEPARTMENTS[3],
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Electrical Ladder Unit 2',
      title: 'Repair High-Mast Relay Timer at Powerloom Estate Gate 2',
      instructions: 'Inspect feeder pillar MCB & dusk-to-dawn relay, restore full illumination.',
      priority: 'P2',
      status: 'IN_PROGRESS',
      verificationStatus: 'NONE',
      dueAt: hoursFromNow(9),
      createdAt: hoursAgo(12),
      startedAt: hoursAgo(3),
    },
    {
      _id: 'wo-088',
      workOrderId: 'WO-2026-000088',
      complaintId: complaints[8],
      municipalityId: IMC.id,
      wardId: WARDS[7],
      departmentId: DEPARTMENTS[1],
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Water Emergency Cell',
      title: 'Valve Gasket Replacement near IGM Civil Hospital',
      instructions: 'Stop subsurface leakage and compact surface patch.',
      priority: 'P1',
      status: 'COMPLETED',
      verificationStatus: 'PENDING_SUPERVISOR',
      completionNotes: 'Replaced 150mm flange rubber gasket, pressure-tested zero leakage, compacted patch.',
      completionEvidence: {
        beforeImages: ['before_valve_leak_igm.jpg'],
        afterImages: ['after_repaired_igm.jpg'],
        notes: 'Pressure normalized and pit sealed cleanly.',
        gpsVerified: true,
      },
      dueAt: hoursFromNow(0.8),
      createdAt: hoursAgo(4.5),
      completedAt: hoursAgo(0.6),
    },
    {
      _id: 'wo-087',
      workOrderId: 'WO-2026-000087',
      complaintId: complaints[9],
      municipalityId: IMC.id,
      wardId: WARDS[9],
      departmentId: DEPARTMENTS[0],
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Civil Paver Maintenance Unit',
      title: 'Reset Sunken Interlocking Paver Blocks at Vikram Nagar',
      instructions: 'Re-level crusher sand cushion and lock edge kerbstones.',
      priority: 'P2',
      status: 'COMPLETED',
      verificationStatus: 'PENDING_SUPERVISOR',
      completionNotes: '18 sq.m. footpath pavers relaid and vibrated.',
      completionEvidence: {
        beforeImages: ['before_pavers_vikram.jpg'],
        afterImages: ['after_pavers_vikram.jpg'],
        notes: 'Footpath leveled smoothly for pedestrians.',
        gpsVerified: true,
      },
      dueAt: hoursFromNow(6),
      createdAt: hoursAgo(16),
      completedAt: hoursAgo(1),
    },
    {
      _id: 'wo-086',
      workOrderId: 'WO-2026-000086',
      complaintId: complaints[10],
      municipalityId: IMC.id,
      wardId: WARDS[8],
      departmentId: DEPARTMENTS[3],
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Streetlight Rapid Crew',
      title: 'Replace 4 LED Luminaires at Awade Nagar Main Lane',
      instructions: 'Install 90W IP66 LED fixtures and verify night lux output.',
      priority: 'P2',
      status: 'VERIFIED',
      verificationStatus: 'SUPERVISOR_APPROVED',
      dueAt: hoursFromNow(10),
      createdAt: hoursAgo(18),
      completedAt: hoursAgo(4),
    },
    {
      _id: 'wo-085',
      workOrderId: 'WO-2026-000085',
      complaintId: complaints[13],
      municipalityId: IMC.id,
      wardId: WARDS[11],
      departmentId: DEPARTMENTS[0],
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Disaster & Road Clearance Team',
      title: 'Saw & Clear Fallen Banyan Branch on Chandur Road',
      instructions: 'Clear carriageway and haul green debris to compost yard.',
      priority: 'P2',
      status: 'VERIFIED',
      verificationStatus: 'CITIZEN_APPROVED',
      dueAt: hoursAgo(12),
      createdAt: hoursAgo(30),
      completedAt: hoursAgo(24),
    },
  ];

  const escalations = [
    {
      _id: 'esc-041',
      escalationId: 'ESC-2026-000041',
      complaintId: complaints[11], // NGS-2026-000133
      municipalityId: IMC.id,
      wardId: WARDS[10],
      departmentId: DEPARTMENTS[1],
      level: 3,
      reason: 'P1 Critical sewage backflow exceeded 4-hour SLA without field suction tanker deployment.',
      trigger: 'SLA_BREACH',
      status: 'ACTIVE',
      escalatedFrom: { _id: 'user-sup', name: 'Sunil Shinde', role: 'DEPARTMENT_SUPERVISOR' },
      escalatedTo: { _id: 'user-ctrl', name: 'Rohan Deshmukh', role: 'NAGARSETU_CONTROLLER' },
      createdAt: hoursAgo(3),
    },
    {
      _id: 'esc-042',
      escalationId: 'ESC-2026-000042',
      complaintId: complaints[12], // NGS-2026-000132
      municipalityId: IMC.id,
      wardId: WARDS[9],
      departmentId: DEPARTMENTS[2],
      level: 2,
      reason: '24-hour Solid Waste SLA threshold crossed due to compactor route obstruction.',
      trigger: 'SLA_BREACH',
      status: 'ACTIVE',
      escalatedFrom: { _id: 'user-wo', name: 'Pravin Jadhav', role: 'WARD_OFFICER' },
      escalatedTo: { _id: 'user-dept', name: 'Er. Rajesh Kulkarni', role: 'DEPARTMENT_OFFICER' },
      createdAt: hoursAgo(2),
    },
    {
      _id: 'esc-043',
      escalationId: 'ESC-2026-000043',
      complaintId: complaints[0], // NGS-2026-000144
      municipalityId: IMC.id,
      wardId: WARDS[5],
      departmentId: DEPARTMENTS[1],
      level: 2,
      reason: 'High citizen impact P1 water main leak nearing 4h emergency ceiling.',
      trigger: 'HIGH_CITIZEN_IMPACT',
      status: 'ACTIVE',
      escalatedFrom: { _id: 'user-wm', name: 'Vikramaditya Mane', role: 'WARD_MEMBER' },
      escalatedTo: { _id: 'user-ctrl', name: 'Rohan Deshmukh', role: 'NAGARSETU_CONTROLLER' },
      createdAt: hoursAgo(0.8),
    },
  ];

  const auditLogs = [
    {
      _id: 'aud-114',
      actorId: { _id: 'user-cit', name: 'Ananya Sharma (Citizen)' },
      actorRole: 'CITIZEN',
      action: 'COMPLAINT_CREATED',
      entityType: 'Complaint',
      entityId: 'NGS-2026-000144',
      metadata: { complaintId: 'NGS-2026-000144', priority: 'P1', ward: 'Prabhag 6' },
      timestamp: hoursAgo(2.5),
    },
    {
      _id: 'aud-113',
      actorId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      actorRole: 'MUNICIPAL_WORKER',
      action: 'WORK_COMPLETED',
      entityType: 'WorkOrder',
      entityId: 'WO-2026-000088',
      metadata: { workOrderId: 'WO-2026-000088', complaintId: 'NGS-2026-000136', gpsVerified: true },
      timestamp: hoursAgo(0.6),
    },
    {
      _id: 'aud-112',
      actorId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      actorRole: 'MUNICIPAL_WORKER',
      action: 'WORK_COMPLETED',
      entityType: 'WorkOrder',
      entityId: 'WO-2026-000087',
      metadata: { workOrderId: 'WO-2026-000087', complaintId: 'NGS-2026-000135', gpsVerified: true },
      timestamp: hoursAgo(1.0),
    },
    {
      _id: 'aud-111',
      actorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      actorRole: 'DEPARTMENT_SUPERVISOR',
      action: 'VERIFICATION_APPROVED',
      entityType: 'WorkOrder',
      entityId: 'WO-2026-000086',
      metadata: { workOrderId: 'WO-2026-000086', decision: 'APPROVE', ward: 'Prabhag 9' },
      timestamp: hoursAgo(2.0),
    },
    {
      _id: 'aud-110',
      actorId: { _id: 'user-ctrl', name: 'Rohan Deshmukh (Controller)' },
      actorRole: 'NAGARSETU_CONTROLLER',
      action: 'ESCALATED',
      entityType: 'Escalation',
      entityId: 'ESC-2026-000041',
      metadata: { escalationId: 'ESC-2026-000041', complaintId: 'NGS-2026-000133', level: 3 },
      timestamp: hoursAgo(3.0),
    },
    {
      _id: 'aud-109',
      actorId: { _id: 'user-ctrl', name: 'Rohan Deshmukh (Controller)' },
      actorRole: 'NAGARSETU_CONTROLLER',
      action: 'WORK_ORDER_CREATED',
      entityType: 'WorkOrder',
      entityId: 'WO-2026-000091',
      metadata: { workOrderId: 'WO-2026-000091', complaintId: 'NGS-2026-000139' },
      timestamp: hoursAgo(2.0),
    },
    {
      _id: 'aud-108',
      actorId: { _id: 'user-ctrl', name: 'Rohan Deshmukh (Controller)' },
      actorRole: 'NAGARSETU_CONTROLLER',
      action: 'ROUTE_APPROVED',
      entityType: 'Complaint',
      entityId: 'NGS-2026-000141',
      metadata: { complaintId: 'NGS-2026-000141', department: 'WATER', ward: 'Prabhag 1' },
      timestamp: hoursAgo(3.8),
    },
    {
      _id: 'aud-107',
      actorId: { _id: 'user-cit', name: 'Ananya Sharma (Citizen)' },
      actorRole: 'CITIZEN',
      action: 'COMPLAINT_CREATED',
      entityType: 'Complaint',
      entityId: 'NGS-2026-000143',
      metadata: { complaintId: 'NGS-2026-000143', priority: 'P2', ward: 'Prabhag 2' },
      timestamp: hoursAgo(4.0),
    },
    {
      _id: 'aud-106',
      actorId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      actorRole: 'MUNICIPAL_WORKER',
      action: 'WORK_STARTED',
      entityType: 'WorkOrder',
      entityId: 'WO-2026-000090',
      metadata: { workOrderId: 'WO-2026-000090', ward: 'Prabhag 3' },
      timestamp: hoursAgo(4.0),
    },
    {
      _id: 'aud-105',
      actorId: { _id: 'user-ctrl', name: 'Rohan Deshmukh (Controller)' },
      actorRole: 'NAGARSETU_CONTROLLER',
      action: 'ROUTE_APPROVED',
      entityType: 'Complaint',
      entityId: 'NGS-2026-000140',
      metadata: { complaintId: 'NGS-2026-000140', department: 'ELEC', ward: 'Prabhag 4' },
      timestamp: hoursAgo(9.5),
    },
    {
      _id: 'aud-104',
      actorId: { _id: 'user-cit', name: 'Ananya Sharma (Citizen)' },
      actorRole: 'CITIZEN',
      action: 'COMPLAINT_CLOSED',
      entityType: 'Complaint',
      entityId: 'NGS-2026-000131',
      metadata: { complaintId: 'NGS-2026-000131', verification: 'CITIZEN_APPROVED' },
      timestamp: hoursAgo(22.0),
    },
  ];

  return {
    complaints,
    workOrders,
    escalations,
    auditLogs,
    counters: { complaint: 144, workOrder: 91, escalation: 43 },
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.complaints) && parsed.complaints.length > 0) {
        return parsed;
      }
    }
  } catch {}
  const initial = createInitialState();
  saveStore(initial);
  return initial;
}

function saveStore(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function appendAudit(state, action, entityType, entityId, metadata = {}) {
  const actor = getActorUser();
  state.auditLogs.unshift({
    _id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actorId: { _id: actor.id || actor._id || 'user-sys', name: actor.name || 'Municipal User' },
    actorRole: actor.role || 'SYSTEM',
    action,
    entityType,
    entityId: String(entityId),
    metadata,
    timestamp: new Date().toISOString(),
  });
}

export const mockGovStore = {
  resetDemoData() {
    const fresh = createInitialState();
    saveStore(fresh);
    return fresh;
  },

  getComplaints(params = {}) {
    const state = loadStore();
    let items = [...state.complaints];

    if (params.status) {
      items = items.filter((c) => c.status === params.status);
    }
    if (params.priority) {
      items = items.filter((c) => c.priority === params.priority);
    }
    if (params.wardId && params.wardId !== 'ALL') {
      items = items.filter((c) => (c.wardId?._id || c.wardId) === params.wardId);
    }
    if (params.departmentId) {
      items = items.filter((c) => (c.departmentId?._id || c.departmentId) === params.departmentId);
    }
    if (params.search) {
      const q = params.search.toLowerCase().trim();
      items = items.filter(
        (c) =>
          (c.complaintId || '').toLowerCase().includes(q) ||
          (c.title || '').toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          (c.location?.address || '').toLowerCase().includes(q)
      );
    }

    const limit = parseInt(params.limit, 10) || 50;
    const total = items.length;
    const sliced = items.slice(0, limit);

    return {
      success: true,
      data: { items: sliced, total, page: 1, limit, totalPages: Math.ceil(total / limit) || 1 },
      message: 'Complaints retrieved from NagarSetu local governance store.',
    };
  },

  getComplaintById(id) {
    const state = loadStore();
    const complaint = state.complaints.find((c) => c._id === id || c.complaintId === id) || state.complaints[0];
    return {
      success: true,
      data: { complaint },
      message: 'Complaint details retrieved.',
    };
  },

  createComplaint(payload) {
    const state = loadStore();
    const actor = getActorUser();
    state.counters.complaint += 1;
    const seq = String(state.counters.complaint).padStart(6, '0');
    const complaintId = `NGS-2026-${seq}`;

    const ward = resolveWard(payload.wardId, payload.location?.coordinates);
    const dept = resolveDepartment(payload.departmentId, payload.category);
    const priority = payload.priority || 'P2';
    const targetHours = priority === 'P1' ? 4 : priority === 'P2' ? 24 : priority === 'P3' ? 48 : 72;

    const newComplaint = {
      _id: `cmp-${state.counters.complaint}`,
      complaintId,
      title: payload.title,
      description: payload.description,
      category: payload.category || 'General Civic Issue',
      wardId: ward,
      departmentId: dept,
      municipalityId: { _id: IMC.id, name: IMC.name, code: 'IMC' },
      citizenId: { _id: actor.id || 'user-cit', name: actor.name || 'Citizen User', email: actor.email || 'citizen@nagarsetu.demo' },
      location: payload.location || { type: 'Point', coordinates: [74.4578, 16.6992], address: `${ward.name}, Ichalkaranji` },
      priority,
      severity: payload.severity || (priority === 'P1' ? 'CRITICAL' : 'HIGH'),
      status: 'SUBMITTED',
      sla: { targetHours, deadline: hoursFromNow(targetHours), state: priority === 'P1' ? 'AT_RISK' : 'ON_TRACK' },
      aiAnalysis: { classification: payload.category || 'Civic Infrastructure', confidence: 0.95, severity: payload.severity || 'HIGH', priority },
      media: payload.media || { images: [], videos: [] },
      statusHistory: [
        { status: 'SUBMITTED', timestamp: new Date().toISOString(), note: `Complaint filed by ${actor.name || 'Citizen'} and queued for AI Routing & Ward Oversight.` },
      ],
      createdAt: new Date().toISOString(),
    };

    state.complaints.unshift(newComplaint);
    appendAudit(state, 'COMPLAINT_CREATED', 'Complaint', complaintId, {
      complaintId,
      priority,
      ward: ward.name,
      department: dept.code,
    });
    saveStore(state);

    return {
      success: true,
      data: { complaint: newComplaint },
      message: `Complaint ${complaintId} created successfully.`,
    };
  },

  getAiRouting(id) {
    const state = loadStore();
    const complaint = state.complaints.find((c) => c._id === id || c.complaintId === id) || state.complaints[0];
    const dept = resolveDepartment(complaint.departmentId?._id || complaint.departmentId, complaint.category);
    const ward = resolveWard(complaint.wardId?._id || complaint.wardId);

    return {
      success: true,
      data: {
        recommendation: {
          recommendedWardId: ward._id,
          recommendedWardName: ward.name,
          recommendedDepartmentId: dept._id,
          recommendedDepartmentName: dept.name,
          recommendedSupervisorId: 'user-sup',
          recommendedSupervisorName: 'Sunil Shinde (Field Supervisor)',
          recommendedWorkerId: 'user-worker',
          recommendedWorkerName: 'Santosh Pawar (Rapid Response Crew)',
          priority: complaint.priority || 'P2',
          severity: complaint.severity || 'HIGH',
          slaTargetHours: complaint.sla?.targetHours || 24,
          confidence: Math.round((complaint.aiAnalysis?.confidence || 0.94) * 100),
          reasons: [
            `NLP semantic classification mapped issue to '${complaint.category}' (${Math.round((complaint.aiAnalysis?.confidence || 0.94) * 100)}% confidence)`,
            `Spatial GIS pin resolved coordinates inside ${ward.name} (${IMC.name})`,
            `Department '${dept.name}' selected from IMC SLA response matrix`,
            `Supervisor Sunil Shinde & Worker Santosh Pawar available in nearest response zone`,
          ],
          disclaimer: 'AI-generated recommendation. Final routing decision remains with authorized municipal personnel.',
        },
      },
    };
  },

  routeComplaint(id, routingData = {}) {
    const state = loadStore();
    const complaint = state.complaints.find((c) => c._id === id || c.complaintId === id);
    if (!complaint) return { success: false, message: 'Complaint not found' };

    const isOverride = routingData.overrideAi === true;
    if (routingData.departmentId) complaint.departmentId = resolveDepartment(routingData.departmentId, complaint.category);
    if (routingData.wardId) complaint.wardId = resolveWard(routingData.wardId);
    if (routingData.priority) complaint.priority = routingData.priority;
    if (routingData.severity) complaint.severity = routingData.severity;
    complaint.status = 'ROUTED';
    complaint.statusHistory.push({
      status: 'ROUTED',
      timestamp: new Date().toISOString(),
      note: isOverride
        ? `Controller override routing: ${routingData.note || 'Manual priority/dept adjustment'}`
        : `Controller accepted AI routing to ${complaint.departmentId?.name || 'Department'}.`,
    });

    appendAudit(state, isOverride ? 'ROUTE_OVERRIDDEN' : 'ROUTE_APPROVED', 'Complaint', complaint.complaintId, {
      complaintId: complaint.complaintId,
      department: complaint.departmentId?.code,
      ward: complaint.wardId?.name,
      isOverride,
    });
    saveStore(state);

    return { success: true, data: { complaint }, message: 'Complaint routed successfully.' };
  },

  citizenVerify(id, { confirmed, reason }) {
    const state = loadStore();
    const complaint = state.complaints.find((c) => c._id === id || c.complaintId === id);
    if (!complaint) return { success: false, message: 'Complaint not found' };

    if (confirmed) {
      complaint.status = 'CLOSED';
      complaint.statusHistory.push({
        status: 'CLOSED',
        timestamp: new Date().toISOString(),
        note: 'Citizen confirmed physical resolution. Case file closed.',
      });
      if (complaint.workOrderId) {
        const wo = state.workOrders.find((w) => w._id === complaint.workOrderId || w.workOrderId === complaint.workOrderId);
        if (wo) {
          wo.status = 'VERIFIED';
          wo.verificationStatus = 'CITIZEN_APPROVED';
        }
      }
      appendAudit(state, 'COMPLAINT_CLOSED', 'Complaint', complaint.complaintId, {
        complaintId: complaint.complaintId,
        verification: 'CITIZEN_APPROVED',
      });
    } else {
      complaint.status = 'REOPENED';
      complaint.statusHistory.push({
        status: 'REOPENED',
        timestamp: new Date().toISOString(),
        note: `Citizen rejected resolution: ${reason || 'Issue still persists'}. Reopened for rework.`,
      });
      state.counters.escalation += 1;
      const escId = `ESC-2026-${String(state.counters.escalation).padStart(6, '0')}`;
      state.escalations.unshift({
        _id: `esc-${state.counters.escalation}`,
        escalationId: escId,
        complaintId: complaint,
        wardId: complaint.wardId,
        departmentId: complaint.departmentId,
        level: 2,
        reason: `Citizen reopened ticket: ${reason || 'Resolution unsatisfactory'}`,
        trigger: 'REPEATED_REOPEN',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      });
      appendAudit(state, 'COMPLAINT_REOPENED', 'Complaint', complaint.complaintId, {
        complaintId: complaint.complaintId,
        escalationId: escId,
        reason,
      });
    }

    saveStore(state);
    return { success: true, data: { complaint }, message: confirmed ? 'Case closed.' : 'Complaint reopened.' };
  },

  getWorkOrders(params = {}) {
    const state = loadStore();
    let list = [...state.workOrders];
    if (params.status) list = list.filter((w) => w.status === params.status);
    return { success: true, data: list };
  },

  createWorkOrder(data) {
    const state = loadStore();
    const complaint = state.complaints.find((c) => c._id === data.complaintId || c.complaintId === data.complaintId);
    if (!complaint) return { success: false, message: 'Complaint not found' };

    state.counters.workOrder += 1;
    const workOrderId = `WO-2026-${String(state.counters.workOrder).padStart(6, '0')}`;
    const dept = resolveDepartment(data.departmentId || complaint.departmentId?._id, complaint.category);
    const ward = resolveWard(complaint.wardId?._id);

    const wo = {
      _id: `wo-${state.counters.workOrder}`,
      workOrderId,
      complaintId: complaint,
      municipalityId: IMC.id,
      wardId: ward,
      departmentId: dept,
      supervisorId: { _id: 'user-sup', name: 'Sunil Shinde (Supervisor)' },
      assignedWorkerId: { _id: 'user-worker', name: 'Santosh Pawar (Worker)' },
      assignedTeam: 'Rapid Field Unit Alpha',
      title: data.title || `Field Repair for ${complaint.complaintId}`,
      instructions: data.instructions || 'Inspect site, resolve civic issue, and upload GPS-verified before/after evidence.',
      priority: data.priority || complaint.priority || 'P2',
      status: 'ASSIGNED',
      verificationStatus: 'NONE',
      dueAt: complaint.sla?.deadline || hoursFromNow(12),
      createdAt: new Date().toISOString(),
    };

    state.workOrders.unshift(wo);
    complaint.workOrderId = wo._id;
    complaint.status = 'ASSIGNED';
    complaint.statusHistory.push({
      status: 'ASSIGNED',
      timestamp: new Date().toISOString(),
      note: `Work Order ${workOrderId} dispatched to ${wo.assignedWorkerId.name}.`,
    });

    appendAudit(state, 'WORK_ORDER_CREATED', 'WorkOrder', workOrderId, {
      workOrderId,
      complaintId: complaint.complaintId,
      department: dept.code,
    });
    saveStore(state);

    return { success: true, data: { workOrder: wo }, message: 'Work Order created.' };
  },

  acceptWorkOrder(id) {
    const state = loadStore();
    const wo = state.workOrders.find((w) => w._id === id || w.workOrderId === id);
    if (!wo) return { success: false };
    wo.status = 'ACCEPTED';
    wo.acceptedAt = new Date().toISOString();

    const comp = state.complaints.find((c) => c._id === (wo.complaintId?._id || wo.complaintId));
    if (comp) {
      comp.status = 'ACCEPTED';
      comp.statusHistory.push({ status: 'ACCEPTED', timestamp: new Date().toISOString(), note: `Field worker accepted ${wo.workOrderId}.` });
      wo.complaintId = comp;
    }
    appendAudit(state, 'WORK_ORDER_ACCEPTED', 'WorkOrder', wo.workOrderId, { workOrderId: wo.workOrderId });
    saveStore(state);
    return { success: true, data: { workOrder: wo } };
  },

  startWorkOrder(id) {
    const state = loadStore();
    const wo = state.workOrders.find((w) => w._id === id || w.workOrderId === id);
    if (!wo) return { success: false };
    wo.status = 'IN_PROGRESS';
    wo.startedAt = new Date().toISOString();

    const comp = state.complaints.find((c) => c._id === (wo.complaintId?._id || wo.complaintId));
    if (comp) {
      comp.status = 'IN_PROGRESS';
      comp.statusHistory.push({ status: 'IN_PROGRESS', timestamp: new Date().toISOString(), note: `Field execution started for ${wo.workOrderId}.` });
      wo.complaintId = comp;
    }
    appendAudit(state, 'WORK_STARTED', 'WorkOrder', wo.workOrderId, { workOrderId: wo.workOrderId });
    saveStore(state);
    return { success: true, data: { workOrder: wo } };
  },

  completeWorkOrder(id, evidenceData = {}) {
    const state = loadStore();
    const wo = state.workOrders.find((w) => w._id === id || w.workOrderId === id);
    if (!wo) return { success: false };
    wo.status = 'COMPLETED';
    wo.completedAt = new Date().toISOString();
    wo.verificationStatus = 'PENDING_SUPERVISOR';
    wo.completionNotes = evidenceData.notes || 'Field work completed and evidence uploaded.';
    wo.completionEvidence = evidenceData;

    const comp = state.complaints.find((c) => c._id === (wo.complaintId?._id || wo.complaintId));
    if (comp) {
      comp.status = 'AWAITING_VERIFICATION';
      comp.statusHistory.push({
        status: 'AWAITING_VERIFICATION',
        timestamp: new Date().toISOString(),
        note: `Resolution evidence submitted for ${wo.workOrderId}. Pending Supervisor verification.`,
      });
      wo.complaintId = comp;
    }
    appendAudit(state, 'WORK_COMPLETED', 'WorkOrder', wo.workOrderId, { workOrderId: wo.workOrderId, gpsVerified: true });
    saveStore(state);
    return { success: true, data: { workOrder: wo } };
  },

  verifyWorkOrder(id, { decision, notes }) {
    const state = loadStore();
    const wo = state.workOrders.find((w) => w._id === id || w.workOrderId === id);
    if (!wo) return { success: false };
    const comp = state.complaints.find((c) => c._id === (wo.complaintId?._id || wo.complaintId));

    if (decision === 'APPROVE') {
      wo.status = 'VERIFIED';
      wo.verificationStatus = 'SUPERVISOR_APPROVED';
      if (comp) {
        comp.status = 'AWAITING_CITIZEN_VERIFICATION';
        comp.statusHistory.push({
          status: 'AWAITING_CITIZEN_VERIFICATION',
          timestamp: new Date().toISOString(),
          note: `Supervisor approved ${wo.workOrderId} (${notes || 'Evidence verified'}). Awaiting citizen confirmation.`,
        });
      }
      appendAudit(state, 'VERIFICATION_APPROVED', 'WorkOrder', wo.workOrderId, { workOrderId: wo.workOrderId, decision });
    } else {
      wo.status = 'IN_PROGRESS';
      wo.verificationStatus = 'SUPERVISOR_REJECTED';
      if (comp) {
        comp.status = 'IN_PROGRESS';
        comp.statusHistory.push({
          status: 'IN_PROGRESS',
          timestamp: new Date().toISOString(),
          note: `Supervisor requested rework: ${notes || 'Additional site verification needed'}.`,
        });
      }
      appendAudit(state, 'VERIFICATION_REJECTED', 'WorkOrder', wo.workOrderId, { workOrderId: wo.workOrderId, decision, notes });
    }
    if (comp) wo.complaintId = comp;
    saveStore(state);
    return { success: true, data: { workOrder: wo } };
  },

  getSlaSummary() {
    const state = loadStore();
    const total = state.complaints.length;
    const breached = state.complaints.filter((c) => c.sla?.state === 'BREACHED').length;
    const atRisk = state.complaints.filter((c) => ['AT_RISK', 'DUE_SOON', 'CRITICAL'].includes(c.sla?.state)).length;
    const active = state.complaints.filter((c) => !['CLOSED', 'REJECTED'].includes(c.status)).length;
    const resolved = state.complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length;
    const complianceRate = total > 0 ? Number((((total - breached) / total) * 100).toFixed(1)) : 100;

    return {
      success: true,
      data: {
        totalComplaints: total,
        activeComplaints: active,
        resolvedComplaints: resolved,
        atRiskCount: atRisk,
        breachedCount: breached,
        complianceRate,
        avgResponseMinutes: 38,
        avgResolutionMinutes: 462,
      },
    };
  },

  getSlaAtRisk() {
    const state = loadStore();
    const complaints = state.complaints.filter(
      (c) => !['CLOSED', 'REJECTED'].includes(c.status) && ['AT_RISK', 'DUE_SOON', 'CRITICAL'].includes(c.sla?.state)
    );
    return { success: true, data: { complaints, workOrders: [] } };
  },

  getSlaBreached() {
    const state = loadStore();
    const complaints = state.complaints.filter(
      (c) => !['CLOSED', 'REJECTED'].includes(c.status) && c.sla?.state === 'BREACHED'
    );
    return { success: true, data: { complaints, workOrders: [] } };
  },

  getEscalations() {
    const state = loadStore();
    return { success: true, data: state.escalations };
  },

  reassignEscalation(id, { notes }) {
    const state = loadStore();
    const esc = state.escalations.find((e) => e._id === id || e.escalationId === id);
    if (!esc) return { success: false };
    esc.status = 'REASSIGNED';
    const compId = esc.complaintId?._id || esc.complaintId?.complaintId;
    const comp = state.complaints.find((c) => c._id === compId || c.complaintId === compId);
    if (comp) {
      comp.status = 'REASSIGNED';
      comp.statusHistory.push({
        status: 'REASSIGNED',
        timestamp: new Date().toISOString(),
        note: `Escalation reassigned by Controller: ${notes || 'Dispatched to senior squad'}`,
      });
      esc.complaintId = comp;
    }
    appendAudit(state, 'REASSIGNED', 'Escalation', esc.escalationId, { escalationId: esc.escalationId, notes });
    saveStore(state);
    return { success: true, data: { escalation: esc } };
  },

  getAuditLogs(params = {}) {
    const state = loadStore();
    let logs = [...state.auditLogs];
    if (params.action) logs = logs.filter((l) => l.action === params.action);
    if (params.search) {
      const q = params.search.toLowerCase().trim();
      logs = logs.filter(
        (l) =>
          (l.action || '').toLowerCase().includes(q) ||
          (l.actorRole || '').toLowerCase().includes(q) ||
          (l.entityId || '').toLowerCase().includes(q) ||
          JSON.stringify(l.metadata || {}).toLowerCase().includes(q)
      );
    }
    return {
      success: true,
      data: logs,
      pagination: { total: logs.length, page: 1, limit: 50 },
    };
  },

  getAnalyticsOverview() {
    const state = loadStore();
    const total = state.complaints.length;
    const active = state.complaints.filter((c) => !['CLOSED', 'REJECTED'].includes(c.status)).length;
    const critical = state.complaints.filter((c) => c.severity === 'CRITICAL' && !['CLOSED', 'REJECTED'].includes(c.status)).length;
    const slaAtRisk = state.complaints.filter((c) => ['AT_RISK', 'DUE_SOON', 'CRITICAL'].includes(c.sla?.state)).length;
    const overdue = state.complaints.filter((c) => c.sla?.state === 'BREACHED').length;
    const resolvedToday = state.complaints.filter((c) => ['RESOLVED', 'CLOSED', 'AWAITING_CITIZEN_VERIFICATION'].includes(c.status)).length;
    const escalatedCount = state.complaints.filter((c) => c.status === 'ESCALATED').length;
    const resolutionRate = total > 0 ? Number((((total - active) / total) * 100).toFixed(1)) : 100;
    const cityHealthScore = Math.min(100, Math.max(40, Math.round(100 - (overdue * 2 + escalatedCount * 3))));

    return {
      success: true,
      data: {
        totalComplaints: total,
        activeComplaints: active,
        criticalComplaints: critical,
        slaAtRisk,
        overdue,
        resolvedToday,
        activeFieldTeams: 12,
        escalatedCount,
        resolutionRate,
        cityHealthScore,
      },
    };
  },

  getAnalyticsComplaints() {
    const state = loadStore();
    const counts = {};
    state.complaints.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    const palette = ['#3B82F6', '#06B6D4', '#F59E0B', '#EC4899', '#10B981', '#8B5CF6'];
    const categories = Object.entries(counts).map(([name, value], idx) => ({
      name,
      value,
      color: palette[idx % palette.length],
    }));
    const trends = [
      { day: 'Mon', reported: 40, resolved: 45, escalated: 2 },
      { day: 'Tue', reported: 54, resolved: 48, escalated: 3 },
      { day: 'Wed', reported: 61, resolved: 52, escalated: 2 },
      { day: 'Thu', reported: 55, resolved: 50, escalated: 1 },
      { day: 'Fri', reported: 49, resolved: 53, escalated: 2 },
      { day: 'Sat', reported: 52, resolved: 56, escalated: 3 },
      { day: 'Sun', reported: 42 + state.complaints.length, resolved: 48, escalated: state.escalations.length },
    ];
    return { success: true, data: { trends, categories } };
  },

  getAnalyticsDepartments() {
    const state = loadStore();
    const data = DEPARTMENTS.slice(0, 4).map((dept) => {
      const matching = state.complaints.filter((c) => (c.departmentId?._id || c.departmentId) === dept._id);
      const active = matching.filter((c) => !['CLOSED', 'REJECTED'].includes(c.status)).length;
      const resolved = matching.filter((c) => ['CLOSED', 'RESOLVED', 'AWAITING_CITIZEN_VERIFICATION'].includes(c.status)).length + 8;
      const breached = matching.filter((c) => c.sla?.state === 'BREACHED').length;
      const total = matching.length + 8;
      const slaRate = Number((((total - breached) / total) * 100).toFixed(1));
      return { name: dept.code, fullName: dept.name, active, resolved, slaRate };
    });
    return { success: true, data };
  },

  getAnalyticsWards() {
    const state = loadStore();
    const data = WARDS.slice(0, 8).map((w) => {
      const matching = state.complaints.filter((c) => (c.wardId?._id || c.wardId) === w._id);
      const active = matching.filter((c) => !['CLOSED', 'REJECTED'].includes(c.status)).length;
      const critical = matching.filter((c) => c.severity === 'CRITICAL').length;
      const slaRisk = matching.filter((c) => ['AT_RISK', 'BREACHED'].includes(c.sla?.state)).length;
      return { ward: `Prabhag ${w.number}`, fullName: w.name, active, critical, slaRisk };
    });
    return { success: true, data };
  },

  getPublicTransparency() {
    const ov = this.getAnalyticsOverview().data;
    return {
      success: true,
      data: {
        totalIssuesReported: 12842 + ov.totalComplaints,
        resolvedIssues: 10416 + ov.resolvedToday,
        resolutionRate: 84.6,
        avgResolutionHours: 7.8,
        slaComplianceRate: this.getSlaSummary().data.complianceRate,
        activeWards: 12,
        activeFieldTeams: 24,
        cityHealthScore: ov.cityHealthScore,
      },
    };
  },
};
