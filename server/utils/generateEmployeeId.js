const crypto = require('crypto');

const generateEmployeeId = (deptCode = 'EMP') => {
  const randomStr = crypto.randomBytes(2).toString('hex').toUpperCase();
  const timestamp = Date.now().toString().slice(-4);
  return `${deptCode}${timestamp}${randomStr}`;
};

module.exports = generateEmployeeId;
