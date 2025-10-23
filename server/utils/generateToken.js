import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'FlyTales123', {
    expiresIn: '30d',
  });
};

export default generateToken;