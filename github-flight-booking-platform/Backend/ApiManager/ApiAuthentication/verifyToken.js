const admin = require('./firebase-config');

const authentication = async (req, res, next) => {
  let token = req.header('Authorization');
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }
  token = token.replace('Bearer ', '');
  try {
    const decodeVal = await admin.auth().verifyIdToken(token);
    if (decodeVal) {
      req.user = decodeVal;
      return next();
    }
    return res.status(401).json({ message: 'Unauthorized' });
  } catch (error) {
    if (error.code === 'auth/argument-error') {
      return res.status(400).json({ message: 'Invalid Firebase ID token' });
    } else {
      console.error('Error verifying Firebase ID token:', error.message);
      return res.status(500).json({ message: 'Internal Server Error' });
    }
  }
};

module.exports = authentication;