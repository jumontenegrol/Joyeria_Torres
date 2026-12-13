import { isSupabaseConfigured, supabase } from '../lib/supabase.js';

function getClient() {
  if (!isSupabaseConfigured || !supabase) throw new Error('Faltan las variables públicas de Supabase.');
  return supabase;
}

export async function getCurrentSession() {
  const { data, error } = await getClient().auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function isAdminUser(userId) {
  const { data, error } = await getClient()
    .from('admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export function subscribeToAuth(callback) {
  const { data } = getClient().auth.onAuthStateChange(callback);
  return () => data.subscription.unsubscribe();
}

export async function signInAdmin(email, password) {
  const { data, error } = await getClient().auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
}

export async function signOutAdmin() {
  const { error } = await getClient().auth.signOut();
  if (error) throw error;
}

export async function requestPasswordReset(email) {
  const redirectTo = `${window.location.origin}/admin/login?recuperar=1`;
  const { error } = await getClient().auth.resetPasswordForEmail(email, { redirectTo });
  if (error) throw error;
}

export async function updateAdminPassword(password) {
  const { error } = await getClient().auth.updateUser({ password });
  if (error) throw error;
}
