import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keyHeaders } from '../../lib/env.ts';

test('neue Supabase-Schlüssel gehen nur ins Feld apikey, alte zusätzlich als Bearer', () => {
  assert.deepEqual(keyHeaders('sb_secret_x'), { apikey: 'sb_secret_x' });
  assert.deepEqual(keyHeaders('eyJ.a.b'), { apikey: 'eyJ.a.b', authorization: 'Bearer eyJ.a.b' });
});
