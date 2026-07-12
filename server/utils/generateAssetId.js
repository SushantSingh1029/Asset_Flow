const crypto = require('crypto');

const generateAssetId = (categoryCode = 'AST') => {
  const randomStr = crypto.randomBytes(3).toString('hex').toUpperCase();
  const timestamp = Date.now().toString().slice(-4);
  return `${categoryCode}-${timestamp}-${randomStr}`;
};

module.exports = generateAssetId;
