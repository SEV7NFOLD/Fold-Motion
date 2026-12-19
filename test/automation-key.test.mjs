import test from 'node:test';
import assert from 'node:assert/strict';
import { requireUser, automationKeyMatches } from '../src/runtime/supabase-server.mjs';

const KEY = 'k'.repeat(32);
const supabaseEnv = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'pub',
  SUPABASE_SECRET_KEY: 'sec',
};

test('the right automation key passes when Supabase sign-in is on', async () => {
  const env = { ...supabaseEnv, AUTOMATION_API_KEY: KEY };
  const auth = await requireUser({ 'x-automation-key': KEY }, { env });
  assert.equal(auth.error, undefined);
  assert.equal(auth.automation, true);
});

test('a wrong or missing key is still refused', async () => {
  const env = { ...supabaseEnv, AUTOMATION_API_KEY: KEY };
  assert.equal((await requireUser({ 'x-automation-key': 'wrong' }, { env })).status, 401);
  assert.equal((await requireUser({}, { env })).status, 401);
});

test('the key does nothing when AUTOMATION_API_KEY is unset or too short', () => {
  assert.equal(automationKeyMatches({ 'x-automation-key': KEY }, {}), false);
  assert.equal(automationKeyMatches({ 'x-automation-key': 'short' }, { AUTOMATION_API_KEY: 'short' }), false);
});
