const Complaint = require('../models/Complaint');
const SystemSetting = require('../models/SystemSetting');

function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function tokenSimilarity(textA = '', textB = '') {
  const tokenize = (str) =>
    new Set(
      str
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2)
    );
  const setA = tokenize(textA);
  const setB = tokenize(textB);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }
  return intersection / Math.max(setA.size, setB.size);
}

async function findSimilarComplaints({ category, lat, lng, title = '', description = '' }) {
  if (lat === undefined || lng === undefined || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
    return [];
  }

  const settings = await SystemSetting.getSettings();
  const radiusMeters = settings.duplicateRadiusMeters || 350;

  // Coarse bounding box (~0.05 degrees ~ 5.5 km) to keep query fast
  const latNum = Number(lat);
  const lngNum = Number(lng);
  const boxDelta = 0.04;

  const candidates = await Complaint.find({
    status: { $nin: ['Resolved', 'Rejected'] },
    'coordinates.lat': { $gte: latNum - boxDelta, $lte: latNum + boxDelta },
    'coordinates.lng': { $gte: lngNum - boxDelta, $lte: lngNum + boxDelta },
    ...(category ? { category } : {}),
  })
    .select('complaintId title category status priority location coordinates createdAt')
    .limit(50)
    .lean();

  const matches = [];
  for (const item of candidates) {
    const distanceMeters = Math.round(
      haversineDistanceMeters(latNum, lngNum, item.coordinates.lat, item.coordinates.lng)
    );
    const similarity = tokenSimilarity(`${title} ${description}`, item.title);

    if (distanceMeters <= radiusMeters || (distanceMeters <= radiusMeters * 2 && similarity >= 0.35)) {
      matches.push({
        ...item,
        distanceMeters,
        similarityScore: Number(similarity.toFixed(2)),
      });
    }
  }

  matches.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return matches.slice(0, 5);
}

module.exports = { findSimilarComplaints, haversineDistanceMeters };
