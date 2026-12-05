import jwt from 'jsonwebtoken';

/**
 * Generate a cryptographically signed JSON Web Token
 * @param {string} id - User ObjectId string
 * @param {string} role - User role (citizen | staff | admin)
 * @returns {string} Signed JWT token
 */
export const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'civictracker_super_secret_jwt_key_2026_dev_secure',
    {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    }
  );
};

export default generateToken;
