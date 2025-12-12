// Authentication middleware
module.exports = function(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Authorization header required' });
    }
    
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Invalid authorization format' });
    }
    
    const token = authHeader.slice(7);
    
    if (!token) {
      return res.status(401).json({ error: 'Token required' });
    }
    
    // For demo purposes - in production, use JWT verification
    if (token === 'hardcoded-token') {
      req.user = { 
        id: '1', 
        name: 'finance_admin', 
        roles: ['finance_officer', 'finance_manager'] 
      };
      return next();
    }
    
    return res.status(403).json({ error: 'Invalid token' });
    
  } catch (err) {
    console.error('Auth middleware error:', err);
    return res.status(500).json({ error: 'Authentication failed' });
  }
};