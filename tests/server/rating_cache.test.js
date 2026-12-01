// Cached reading of the rating lists (utils/cache.js).
const { test, before, after, beforeEach, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const server = require('./helper');

before(server.start);
after(server.stop);
beforeEach(server.clearData);
afterEach(() => mock.restoreAll());

const WEEK = new Date('2026-01-11T00:00:00Z');

function addRating(userName, value) {
  const Rating = require('../../models/Rating');
  const mongoose = require('mongoose');
  return new Rating({
    date: WEEK, userId: new mongoose.Types.ObjectId(), userName: userName, value: value,
    missedWeek: 0, details: {puzzles: []},
  }).save();
}

test('Simultaneous requests for the rating of one week make one read from the database', async () => {
  const Rating = require('../../models/Rating');
  const cache = require('../../utils/cache');
  await addRating('Alice', 1500);
  const find = mock.method(Rating, 'find');

  const [first, second] = await Promise.all([cache.readRating(WEEK), cache.readRating(new Date(WEEK))]);
  assert.equal(find.mock.callCount(), 1);
  assert.deepEqual(first.map(rating => rating.userName), ['Alice']);
  assert.equal(second, first);

  // The next request takes the list from the cache.
  await cache.readRating(WEEK);
  assert.equal(find.mock.callCount(), 1);
});

test('Rating is read again after the recount', async () => {
  const cache = require('../../utils/cache');
  await addRating('Alice', 1500);
  assert.equal((await cache.readRating(WEEK)).length, 1);

  await addRating('Bob', 1400);
  assert.equal((await cache.readRating(WEEK)).length, 1);
  cache.clearRating(WEEK);
  assert.equal((await cache.readRating(WEEK)).length, 2);
});

test('Failed read of the rating is not kept', async () => {
  const Rating = require('../../models/Rating');
  const cache = require('../../utils/cache');
  await addRating('Alice', 1500);
  const find = mock.method(Rating, 'find', () => ({lean: () => ({exec: () => Promise.reject(new Error('no connection'))})}));
  await assert.rejects(cache.readRating(WEEK), /no connection/);

  find.mock.restore();
  assert.equal((await cache.readRating(WEEK)).length, 1);
});

test('Rating page is shown and the admin recount refreshes it', async () => {
  await addRating('Alice', 1500);
  const admin = await server.loginAs({name: 'Admin', email: 'admin@example.com', role: 'admin'});

  const page = await admin.get('/rating/2026-01-11');
  assert.equal(page.status, 200);
  assert.match(page.text, /Alice/);

  // The week has no puzzles and no previous ratings, so the recount leaves the list empty.
  const recount = await admin.get('/rating/2026-01-11/recount');
  assert.equal(recount.status, 302);
  assert.doesNotMatch((await admin.get('/rating/2026-01-11')).text, /Alice/);
});
