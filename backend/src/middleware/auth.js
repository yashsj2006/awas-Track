import jwt from 'jsonwebtoken';

function getJwtSecret() {
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  return process.env.JWT_SECRET || 'awastrack_dev_secret_change_in_production';
}

export function isGovernmentEmail(email) {
  if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+$/.test(email.trim())) return false;
  const domain = email.trim().toLowerCase().split('@')[1];
  return ['.gov.in', '.nic.in'].some((suffix) => domain.endsWith(suffix));
}

export function signToken(user) {
  return jwt.sign(
    {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      roleLabel: user.roleLabel,
      department: user.department,
      ulb: user.ulb,
    },
    getJwtSecret(),
    { expiresIn: '12h' }
  );
}

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Provide a valid Bearer token.' });
  }
  const token = authHeader.split(' ')[1];
  try {
    req.user = jwt.verify(token, getJwtSecret());
    if (!isGovernmentEmail(req.user.email)) {
      return res.status(403).json({ error: 'Staff access is limited to authorised government personnel.' });
    }
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied for role '${req.user?.roleLabel || req.user?.role}'. Authorised roles: ${allowedRoles.join(', ')}.`,
      });
    }
    return next();
  };
}
