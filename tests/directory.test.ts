import { test } from 'node:test';
import assert from 'node:assert/strict';
import { availableCampusItems } from '../src/data/campusDirectory';

test('recommendable dishes follow branch hours in Malaysia', () => {
  const at = (utc: string) => availableCampusItems(new Date(utc));
  assert.deepEqual(at('2026-12-04T23:59:00Z'), []); // Saturday, 07:59 MYT
  assert.equal(at('2026-12-05T00:00:00Z').length, 2); // Saturday, 08:00 MYT
  assert.equal(at('2026-12-05T02:30:00Z').length, 6); // Saturday, 10:30 MYT
  assert.ok(at('2026-12-07T09:00:00Z').every(item => item.category !== 'food'));
  assert.deepEqual(at('2027-02-03T05:00:00Z'), []);
});
