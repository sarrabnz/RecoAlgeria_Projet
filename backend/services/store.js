// Mode sans base de données (développement local)
module.exports = {
  users: [],
  subscriptions: [],
  jobs: [],
  clientApis: [],
  notifications: [],
  revokedTokens: [],       // Blacklist tokens JWT
  passwordResetTokens: [], // Tokens reset mot de passe
  emailVerifyTokens: [],   // Tokens vérification email
  adminLogs: [],           // Historique actions admin
};
