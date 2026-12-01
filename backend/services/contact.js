function applyContactPhone(user, phone) {
  if (typeof phone !== 'string') return;
  const number = phone.trim().replace(/[\s()-]/g, '');
  if (number && !/^(?:\+92|0)3\d{9}$/.test(number)) {
    const error = new Error('Enter a valid Pakistani mobile number or leave it blank.');
    error.status = 400;
    throw error;
  }
  user.phone = number || undefined;
}

module.exports = { applyContactPhone };
