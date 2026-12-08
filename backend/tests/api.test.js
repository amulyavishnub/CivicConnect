const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';

const app = require('../src/app');
const { seedDatabase, ensureSeededIfEmpty } = require('../src/utils/seed');
const Complaint = require('../src/models/Complaint');
const SystemSetting = require('../src/models/SystemSetting');

// Minimal valid 1x1 PNG buffer for Multer upload tests
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

describe('CivicConnect Full-Stack API Integration Tests', () => {
  let mongod;
  let citizenToken;
  let secondCitizenToken;
  let authorityToken;
  let adminToken;
  let createdComplaintMongoId;
  let createdComplaintCode;
  let roadsDepartmentId;
  let roadsOfficerId;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    await seedDatabase({ clearExisting: true });
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('TC-01: Citizen registration creates account & rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Kiran Deshpande',
      email: 'kiran.test@example.com',
      password: 'Password123!',
      phone: '+91-98200-55555',
      address: 'Kothrud, Pune',
    });

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.role, 'citizen');
    assert.ok(res.body.token);
    assert.equal(res.body.user.password, undefined);
    secondCitizenToken = res.body.token;

    const dupRes = await request(app).post('/api/auth/register').send({
      fullName: 'Kiran Duplicate',
      email: 'kiran.test@example.com',
      password: 'Password123!',
      phone: '+91-98200-55556',
    });
    assert.equal(dupRes.statusCode, 409);
  });

  it('TC-02: Login authenticates Citizen, Authority, and Admin and rejects wrong password', async () => {
    const badRes = await request(app).post('/api/auth/login').send({
      email: 'citizen@civicconnect.gov',
      password: 'WrongPassword!',
    });
    assert.equal(badRes.statusCode, 401);

    const citRes = await request(app).post('/api/auth/login').send({
      email: 'citizen@civicconnect.gov',
      password: 'Password123!',
    });
    assert.equal(citRes.statusCode, 200);
    citizenToken = citRes.body.token;

    const authRes = await request(app).post('/api/auth/login').send({
      email: 'roads.officer@civicconnect.gov',
      password: 'Password123!',
    });
    assert.equal(authRes.statusCode, 200);
    assert.equal(authRes.body.user.role, 'authority');
    authorityToken = authRes.body.token;
    roadsOfficerId = authRes.body.user._id;
    roadsDepartmentId = authRes.body.user.department._id;

    const admRes = await request(app).post('/api/auth/login').send({
      email: 'admin@civicconnect.gov',
      password: 'Password123!',
    });
    assert.equal(admRes.statusCode, 200);
    assert.equal(admRes.body.user.role, 'admin');
    adminToken = admRes.body.token;
  });

  it('TC-03: Unauthenticated & unauthorized role access is blocked', async () => {
    const unauth = await request(app).get('/api/complaints');
    assert.equal(unauth.statusCode, 401);

    const citizenAdminAttempt = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(citizenAdminAttempt.statusCode, 403);

    const citizenDeptAttempt = await request(app)
      .post('/api/departments')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ name: 'Unauthorized Dept', code: 'UNAUTH', description: 'Should fail' });
    assert.equal(citizenDeptAttempt.statusCode, 403);
  });

  it('TC-04: Smart complaint categorization returns relevant category suggestion', async () => {
    const res = await request(app)
      .post('/api/complaints/suggest-category')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'Water pipe burst flooding street',
        description: 'Main drinking water pipeline is leaking heavily near junction.',
      });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.suggestion.category, 'Water Leakage & Supply');
    assert.ok(res.body.suggestion.confidence > 0.5);
  });

  it('TC-05: Citizen submits complaint with PNG image upload and receives unique ID', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Severe asphalt pothole near Bandra Station West')
      .field('description', 'Deep pothole causing traffic slowdown and vehicle damage during peak hours.')
      .field('category', 'Road Damage & Potholes')
      .field('priority', 'High')
      .field('address', 'Station Road, Bandra West')
      .field('ward', 'Ward H-West')
      .field('lat', '19.0544')
      .field('lng', '72.8402')
      .attach('images', TINY_PNG_BUFFER, 'pothole-evidence.png');

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.complaint.status, 'Submitted');
    assert.match(res.body.complaint.complaintId, /^CC-\d{4}-[A-F0-9]{6}$/);
    assert.equal(res.body.complaint.images.length, 1);

    createdComplaintMongoId = res.body.complaint._id;
    createdComplaintCode = res.body.complaint.complaintId;

    // Second citizen should not be allowed to read first citizen's private complaint details
    const otherRes = await request(app)
      .get(`/api/complaints/${createdComplaintMongoId}`)
      .set('Authorization', `Bearer ${secondCitizenToken}`);
    assert.equal(otherRes.statusCode, 403);
  });

  it('TC-06: Rejects invalid non-image file upload', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Invalid file upload test complaint')
      .field('description', 'Testing that non-image text files are rejected by Multer security filter.')
      .field('category', 'Road Damage & Potholes')
      .field('address', 'Test Street')
      .field('lat', '19.0544')
      .field('lng', '72.8402')
      .attach('images', Buffer.from('not an image'), 'malicious.txt');

    assert.equal(res.statusCode, 400);
  });

  it('TC-07: Duplicate complaint detector identifies nearby active issue', async () => {
    const res = await request(app)
      .post('/api/complaints/check-duplicates')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        category: 'Road Damage & Potholes',
        lat: 19.0546,
        lng: 72.8403,
        title: 'Pothole near Bandra Station West',
      });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.hasDuplicates, true);
    assert.ok(res.body.similarComplaints.some((c) => c.complaintId === createdComplaintCode));
  });

  it('TC-08: Admin assigns complaint to department and authority officer', async () => {
    const res = await request(app)
      .put(`/api/complaints/${createdComplaintMongoId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        departmentId: roadsDepartmentId,
        officerId: roadsOfficerId,
        priority: 'Critical',
        note: 'High commuter traffic zone; dispatched immediately.',
      });

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.complaint.status, 'Assigned');
    assert.equal(res.body.complaint.priority, 'Critical');
    assert.equal(String(res.body.complaint.assignedDepartment._id), String(roadsDepartmentId));
  });

  it('TC-09: Municipal Authority updates status to In Progress and resolves with after-photo', async () => {
    const inProg = await request(app)
      .put(`/api/complaints/${createdComplaintMongoId}/status`)
      .set('Authorization', `Bearer ${authorityToken}`)
      .send({
        status: 'In Progress',
        note: 'Road repair team arrived at Bandra Station West.',
      });
    assert.equal(inProg.statusCode, 200);
    assert.equal(inProg.body.complaint.status, 'In Progress');

    const resolved = await request(app)
      .put(`/api/complaints/${createdComplaintMongoId}/status`)
      .set('Authorization', `Bearer ${authorityToken}`)
      .field('status', 'Resolved')
      .field('note', 'Pothole resurfaced and compacted.')
      .field('resolutionSummary', 'Hot-mix asphalt patch applied and cured.')
      .attach('images', TINY_PNG_BUFFER, 'after-repair.png');

    assert.equal(resolved.statusCode, 200);
    assert.equal(resolved.body.complaint.status, 'Resolved');
    assert.ok(resolved.body.complaint.resolvedDate);
    assert.equal(resolved.body.complaint.resolutionDetails.afterImages.length, 1);
  });

  it('TC-10: Public tracking returns timeline & public map protects citizen privacy', async () => {
    const trackRes = await request(app).get(`/api/complaints/track/${createdComplaintCode}`);
    assert.equal(trackRes.statusCode, 200);
    assert.equal(trackRes.body.complaint.status, 'Resolved');
    assert.ok(trackRes.body.complaint.progressUpdates.length >= 4);

    const publicRes = await request(app).get('/api/complaints/public');
    assert.equal(publicRes.statusCode, 200);
    assert.ok(publicRes.body.complaints.length > 0);
    assert.equal(publicRes.body.complaints[0].citizenId, undefined);
  });

  it('TC-11: Citizen receives notifications and marks one as read', async () => {
    const notifRes = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.equal(notifRes.statusCode, 200);
    assert.ok(notifRes.body.notifications.length > 0);
    const target = notifRes.body.notifications.find((n) => n.complaintCode === createdComplaintCode);
    assert.ok(target);

    const markRes = await request(app)
      .put(`/api/notifications/${target._id}/read`)
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(markRes.statusCode, 200);
    assert.equal(markRes.body.notification.readStatus, true);
  });

  it('TC-12: Citizen submits feedback and rating for resolved complaint', async () => {
    const fbRes = await request(app)
      .post('/api/feedback')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        complaintId: createdComplaintMongoId,
        rating: 5,
        comments: 'Fast repair and clean road surface.',
      });

    assert.equal(fbRes.statusCode, 201);
    assert.equal(fbRes.body.feedback.rating, 5);
  });

  it('TC-13: Citizen can reopen a resolved complaint with a valid reason', async () => {
    const reopenRes = await request(app)
      .post(`/api/complaints/${createdComplaintMongoId}/reopen`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        reason: 'Asphalt edge started crumbling after evening rain.',
      });

    assert.equal(reopenRes.statusCode, 200);
    assert.equal(reopenRes.body.complaint.status, 'Reopened');
    assert.equal(reopenRes.body.complaint.reopenHistory.length, 1);
  });

  it('TC-14: Admin operations (create department, SLA escalation check, live analytics)', async () => {
    const deptRes = await request(app)
      .post('/api/departments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Urban Forestry Cell',
        code: 'UFC',
        description: 'Tree trimming and green canopy protection.',
        slaHours: 48,
      });
    assert.equal(deptRes.statusCode, 201);

    // Backdate deadline on our reopened complaint to verify automatic SLA escalation
    await Complaint.findByIdAndUpdate(createdComplaintMongoId, {
      priority: 'High',
      deadlineAt: new Date(Date.now() - 3600 * 1000),
      isOverdue: false,
    });

    const escRes = await request(app)
      .post('/api/complaints/escalate')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(escRes.statusCode, 200);
    assert.ok(escRes.body.escalatedCount >= 1);

    const analyticsRes = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(analyticsRes.statusCode, 200);
    assert.ok(analyticsRes.body.summary.total >= 11);
    assert.ok(analyticsRes.body.departmentPerformance.length >= 5);
  });

  it('TC-15: Idempotent SystemSetting upsert and repeat seeding preserve existing settings without E11000', async () => {
    // Customize existing settings via Admin API
    const updateRes = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ duplicateRadiusMeters: 625, supportEmail: 'custom@civicconnect.gov' });
    assert.equal(updateRes.statusCode, 200);
    assert.equal(updateRes.body.settings.duplicateRadiusMeters, 625);

    // Concurrent getSettings() calls must not fail or overwrite custom settings
    const [s1, s2, s3] = await Promise.all([
      SystemSetting.getSettings(),
      SystemSetting.getSettings(),
      SystemSetting.getSettings(),
    ]);
    assert.equal(s1.duplicateRadiusMeters, 625);
    assert.equal(s2.supportEmail, 'custom@civicconnect.gov');
    assert.equal(String(s1._id), String(s3._id));

    // Re-running non-destructive seed & ensureSeededIfEmpty must not throw E11000 or reset settings
    await seedDatabase({ clearExisting: false });
    await ensureSeededIfEmpty();

    const afterSeed = await SystemSetting.getSettings();
    assert.equal(afterSeed.duplicateRadiusMeters, 625);
    assert.equal(afterSeed.supportEmail, 'custom@civicconnect.gov');
    assert.equal(await SystemSetting.countDocuments({ key: 'global' }), 1);
  });
});
