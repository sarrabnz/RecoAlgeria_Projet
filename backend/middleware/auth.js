const jwt = require('jsonwebtoken');
const supabase = require('../services/supabase');
const store = require('../services/store');

const JWT_SECRET = process.env.JWT_SECRET || 'recsys_secret_dev_2024';
const useDB = !!supabase;

const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token manquant. Authentification requise.' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(403).json({ error: 'Token invalide ou expiré.' });
  }

  // Vérifier si le token a été révoqué (blacklist)
  try {
    if (decoded.jti) {
      if (useDB) {
        const { data: revoked } = await supabase
          .from('revoked_tokens')
          .select('id')
          .eq('token_jti', decoded.jti)
          .maybeSingle();
        if (revoked) return res.status(401).json({ error: 'Session expirée. Reconnectez-vous.' });
      } else {
        // Mode dev: vérification en mémoire
        const revokedList = store.revokedTokens || [];
        if (revokedList.includes(decoded.jti)) {
          return res.status(401).json({ error: 'Session expirée. Reconnectez-vous.' });
        }
      }
    }
  } catch (err) {
    console.warn('Token blacklist check failed:', err.message);
    // Ne pas bloquer si la vérification échoue
  }

  req.user = decoded;
  next();
};

module.exports = { authenticateToken, JWT_SECRET };
