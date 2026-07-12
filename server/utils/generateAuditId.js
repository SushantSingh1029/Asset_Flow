const crypto = require('crypto');

const generateAuditId = () => {
  const randomStr = crypto.randomBytes(3).toString('hex').toUpperCase();
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `ADT-${year}${month}-${randomStr}`;
};

module.exports = generateAuditId;
