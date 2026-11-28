/* ==============================================================================
   LOCALCARE INFINITY - USER UPGRADE & HISTORY TEST SUITE
   Tests Registration, Authentication, Profile Updates & History Persistence
   ============================================================================== */

const assert = require('assert');
const { handleApi } = require('../server.js');
const db = require('../backend/database.js');
const auth = require('../backend/auth.js');

function dispatchApi(method, pathStr, body = null, headers = {}) {
  return new Promise((resolve) => {
    const fullUrl = new URL(pathStr, 'http://127.0.0.1:3000');
    const pathname = fullUrl.pathname;
    const query = Object.fromEntries(fullUrl.searchParams.entries());

    const payload = body ? JSON.stringify(body) : '';
    const reqHeaders = {
      'content-type': 'application/json',
      'content-length': Buffer.byteLength(payload),
      ...headers
    };

    const req = {
      method: method.toUpperCase(),
      url: pathStr,
      headers: reqHeaders,
      socket: { remoteAddress: '127.0.0.1' },
      on(event, handler) {
        if (event === 'data' && payload) handler(Buffer.from(payload));
        if (event === 'end') handler();
        return this;
      }
    };

    let statusCode = 200;
    const resHeaders = {};
    let responseData = '';

    const res = {
      setHeader(k, v) { resHeaders[k.toLowerCase()] = v; },
      writeHead(code, hdrs = {}) {
        statusCode = code;
        for (const [k, v] of Object.entries(hdrs)) {
          resHeaders[k.toLowerCase()] = v;
        }
      },
      end(chunk = '') {
        responseData += chunk;
        let parsed = responseData;
        try {
          parsed = JSON.parse(responseData);
        } catch (e) {}

        resolve({
          status: statusCode,
          headers: resHeaders,
          data: parsed
        });
      }
    };

    handleApi(req, res, { pathname, query }, query);
  });
}

async function runTestSuite() {
  console.log('\n================================================================');
  console.log('  LOCALCARE INFINITY - USER UPGRADE & HISTORY INTEGRATION TESTS');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✓ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✕ [FAIL] ${name}: ${err.message}`);
      failed++;
    }
  }

  const timestamp = Date.now();
  const testUserEmail = `chethan_${timestamp}@localcare.in`;
  const testUserPhone = `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`;
  const testPassword = 'Password@2026!';

  let userToken = null;
  let userId = null;
  let createdHistoryId = null;

  // 1. User Registration with All Demographic Fields
  await test('POST /api/auth/register with full Indian demographic fields', async () => {
    const res = await dispatchApi('POST', '/api/auth/register', {
      fullName: 'Chethan Kumar',
      email: testUserEmail,
      phone: testUserPhone,
      password: testPassword,
      address: '#42, 7th Cross, Koramangala 4th Block',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      pincode: '560034',
      role: 'customer'
    });

    assert.strictEqual(res.status, 201, 'Registration should return 201 Created');
    assert(res.data.token, 'Should return authentication JWT token');
    assert(res.data.user, 'Should return user object');
    assert(res.data.profile, 'Should return linked customer profile');
    assert.strictEqual(res.data.profile.full_name, 'Chethan Kumar');
    assert.strictEqual(res.data.profile.state, 'Karnataka');
    assert.strictEqual(res.data.profile.district, 'Bengaluru Urban');
    assert.strictEqual(res.data.profile.pincode, '560034');

    userToken = res.data.token;
    userId = res.data.user.id;

    // Verify password is not plain-text in database
    const dbUser = db.findById('users', userId);
    assert(dbUser, 'User must exist in DB');
    assert.notStrictEqual(dbUser.password_hash, testPassword, 'Password must be hashed');
    assert(dbUser.salt, 'Unique salt must be generated');
  });

  // 2. User Authentication (Login)
  await test('POST /api/auth/login validates credentials and issues token', async () => {
    const res = await dispatchApi('POST', '/api/auth/login', {
      identifier: testUserEmail,
      password: testPassword
    });

    assert.strictEqual(res.status, 200, 'Login should succeed with 200 OK');
    assert(res.data.token, 'Should issue new JWT token');
    assert.strictEqual(res.data.user.id, userId, 'User ID must match');
    assert.strictEqual(res.data.profile.pincode, '560034', 'Profile details must match');
  });

  // 3. User Profile Retrieval
  await test('GET /api/auth/me returns authenticated user and full profile', async () => {
    const res = await dispatchApi('GET', '/api/auth/me', null, {
      authorization: `Bearer ${userToken}`
    });

    assert.strictEqual(res.status, 200, 'Profile retrieval should return 200 OK');
    assert.strictEqual(res.data.user.id, userId);
    assert.strictEqual(res.data.profile.full_name, 'Chethan Kumar');
    assert.strictEqual(res.data.profile.city, 'Bengaluru');
  });

  // 4. User Profile Update
  await test('PUT /api/auth/profile updates personal details and persists to DB', async () => {
    const newMobile = `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`;
    const res = await dispatchApi('PUT', '/api/auth/profile', {
      fullName: 'Chethan B.K.',
      mobile: newMobile,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
      address: 'Near Sahyadri Campus, Adyar',
      state: 'Karnataka',
      district: 'Dakshina Kannada',
      city: 'Valachil (Olachi Village)',
      pincode: '575028'
    }, {
      authorization: `Bearer ${userToken}`
    });

    assert.strictEqual(res.status, 200, 'Profile update should return 200 OK');
    assert.strictEqual(res.data.profile.full_name, 'Chethan B.K.');
    assert.strictEqual(res.data.profile.city, 'Valachil (Olachi Village)');
    assert.strictEqual(res.data.profile.pincode, '575028');

    // Confirm direct persistence in database
    const profileInDb = db.findOne('customer_profiles', c => c.user_id === userId);
    assert.strictEqual(profileInDb.city, 'Valachil (Olachi Village)', 'DB must reflect updated city');
    assert.strictEqual(profileInDb.pincode, '575028', 'DB must reflect updated PIN code');
  });

  // 5. User Activity History - Recording Multiple Activity Types
  await test('POST /api/user/history records searches, locations, viewed businesses, categories', async () => {
    // 5a. Search
    const searchRes = await dispatchApi('POST', '/api/user/history', {
      activity_type: 'search',
      title: 'Searched "AC repair in Valachil"',
      details: { query: 'AC repair in Valachil', city: 'Mangaluru' }
    }, { authorization: `Bearer ${userToken}` });

    assert.strictEqual(searchRes.status, 201, 'Should record search activity');
    assert(searchRes.data.record.id, 'Must assign record ID');
    createdHistoryId = searchRes.data.record.id;

    // 5b. Location
    await dispatchApi('POST', '/api/user/history', {
      activity_type: 'location',
      title: 'Selected Location: Valachil (Olachi Village)',
      details: { city: 'Valachil (Olachi Village)', lat: 12.8711, lng: 74.9312 }
    }, { authorization: `Bearer ${userToken}` });

    // 5c. View Business
    await dispatchApi('POST', '/api/user/history', {
      activity_type: 'view_business',
      title: 'Viewed Apollo Dental Clinic',
      details: { businessId: 'b-101', category: 'health' }
    }, { authorization: `Bearer ${userToken}` });

    // 5d. Category
    await dispatchApi('POST', '/api/user/history', {
      activity_type: 'category',
      title: 'Browsed Category: Healthcare & Clinics',
      details: { categoryId: 'health' }
    }, { authorization: `Bearer ${userToken}` });

    // 5e. Booking
    await dispatchApi('POST', '/api/user/history', {
      activity_type: 'booking',
      title: 'Confirmed Booking #LC-BK-9999 (AC Power Jet)',
      details: { bookingId: 'LC-BK-9999', amount: 599 }
    }, { authorization: `Bearer ${userToken}` });

    // 5f. Favourite
    await dispatchApi('POST', '/api/user/history', {
      activity_type: 'favourite',
      title: 'Saved to Favourites: Giri Manja\'s Coastal Seafood',
      details: { businessId: 'b-giri-manja' }
    }, { authorization: `Bearer ${userToken}` });
  });

  // 6. User Activity History - Retrieval & Filter Verification
  await test('GET /api/user/history retrieves user activities with timestamps and filters', async () => {
    const res = await dispatchApi('GET', '/api/user/history', null, {
      authorization: `Bearer ${userToken}`
    });

    assert.strictEqual(res.status, 200, 'History retrieval should return 200 OK');
    assert(res.data.history.length >= 6, 'Must contain all 6 recorded activities');

    // Verify timestamp existence on all records
    for (const item of res.data.history) {
      assert(item.created_at, 'Every activity item must have created_at timestamp');
      assert.strictEqual(item.user_id, userId, 'Activities must belong to authenticated user');
    }

    // Verify category filter
    const searchOnlyRes = await dispatchApi('GET', '/api/user/history?type=search', null, {
      authorization: `Bearer ${userToken}`
    });
    assert.strictEqual(searchOnlyRes.status, 200);
    assert(searchOnlyRes.data.history.every(h => h.activity_type === 'search'), 'Filter must isolate search records');
  });

  // 7. Multi-User Isolation (Users only see their own history)
  await test('Multi-user isolation prevents unauthorized cross-user history access', async () => {
    // Register second user
    const otherUserRes = await dispatchApi('POST', '/api/auth/register', {
      fullName: 'Other User',
      email: `other_${timestamp}@localcare.in`,
      phone: `+91 9${Math.floor(100000000 + Math.random() * 900000000)}`,
      password: 'OtherPassword123!',
      address: 'MG Road',
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      city: 'Bengaluru',
      pincode: '560001',
      role: 'customer'
    });

    const otherToken = otherUserRes.data.token;

    // Second user queries their history -> should have 0 records
    const otherHistoryRes = await dispatchApi('GET', '/api/user/history', null, {
      authorization: `Bearer ${otherToken}`
    });
    assert.strictEqual(otherHistoryRes.status, 200);
    assert.strictEqual(otherHistoryRes.data.history.length, 0, 'New user must have empty history');

    // Second user attempts to delete first user's history record
    const illegalDelete = await dispatchApi('DELETE', `/api/user/history/${createdHistoryId}`, null, {
      authorization: `Bearer ${otherToken}`
    });
    assert.strictEqual(illegalDelete.status, 404, 'Must reject deleting another user\'s history');
  });

  // 8. Individual History Record Deletion
  await test('DELETE /api/user/history/:id deletes specific history record', async () => {
    const res = await dispatchApi('DELETE', `/api/user/history/${createdHistoryId}`, null, {
      authorization: `Bearer ${userToken}`
    });

    assert.strictEqual(res.status, 200, 'Delete must return 200 OK');
    const verifyRes = await dispatchApi('GET', '/api/user/history', null, {
      authorization: `Bearer ${userToken}`
    });
    assert(!verifyRes.data.history.some(h => h.id === createdHistoryId), 'Deleted record must no longer exist');
  });

  // 9. History Persistence After Logout & Re-Login
  await test('History persists across logout and reappears after login', async () => {
    // 9a. Logout
    const logoutRes = await dispatchApi('POST', '/api/auth/logout', null, {
      authorization: `Bearer ${userToken}`
    });
    assert.strictEqual(logoutRes.status, 200, 'Logout should succeed');

    // 9b. Re-login
    const loginRes = await dispatchApi('POST', '/api/auth/login', {
      identifier: testUserEmail,
      password: testPassword
    });
    assert.strictEqual(loginRes.status, 200);
    const newToken = loginRes.data.token;

    // 9c. Verify history still exists
    const historyRes = await dispatchApi('GET', '/api/user/history', null, {
      authorization: `Bearer ${newToken}`
    });
    assert(historyRes.data.history.length >= 5, 'History must persist in database after logout and re-login');
  });

  // 10. Clear All User History
  await test('DELETE /api/user/history clears authenticated user history', async () => {
    const res = await dispatchApi('DELETE', '/api/user/history', null, {
      authorization: `Bearer ${userToken}`
    });

    assert.strictEqual(res.status, 200, 'Clear must return 200 OK');
    const verifyRes = await dispatchApi('GET', '/api/user/history', null, {
      authorization: `Bearer ${userToken}`
    });
    assert.strictEqual(verifyRes.data.history.length, 0, 'History should now be empty');
  });

  console.log('\n================================================================');
  console.log(`  USER UPGRADE TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log('================================================================\n');

  if (failed > 0) process.exit(1);
}

runTestSuite();
