const crypto = require('crypto');

function generateComplaintId() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CC-${year}-${suffix}`;
}

module.exports = { generateComplaintId };
