// services/supabase.js
// Client Supabase partagé pour tout le backend

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.warn('⚠️  Variables Supabase manquantes dans .env — mode in-memory activé (données non persistées).');
}

// On utilise la SERVICE KEY (pas la anon key) pour bypasser RLS côté backend
let supabase = null;

if (SUPABASE_URL && SUPABASE_SERVICE_KEY) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false }
    });
    console.log('✅ Client Supabase initialisé.');
  } catch (err) {
    console.error('❌ Erreur initialisation Supabase:', err.message);
    console.warn('⚠️  Passage en mode in-memory.');
    supabase = null;
  }
}

module.exports = supabase;
