const PORT = 5000;
const BASE_URL = `http://127.0.0.1:${PORT}/api`;

const logTest = (name, passed, extra = '') => {
  if (passed) {
    console.log(`[PASS] ${name} ${extra}`);
  } else {
    console.error(`[FAIL] ${name} ${extra}`);
  }
};

const runTests = async () => {
  console.log('--- STARTING PROPSPACE BACKEND API TESTS ---');
  
  let user1Token = '';
  let user1Id = '';
  let user2Token = '';
  let propertyId = '';

  const user1Data = {
    username: 'testuser_' + Date.now(),
    email: `testuser_${Date.now()}@example.com`,
    password: 'securePassword123'
  };

  const user2Data = {
    username: 'testowner_' + Date.now(),
    email: `testowner_${Date.now()}@example.com`,
    password: 'ownerPassword123'
  };

  try {
    // 1. Test registration (User 1)
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user1Data),
    });
    const registerData = await registerRes.json();
    logTest('Register User 1', registerRes.status === 201 && registerData.success, `(Status: ${registerRes.status})`);
    
    if (registerRes.status === 201) {
      user1Token = registerData.token;
      user1Id = registerData._id;
    }

    // 2. Test duplicate registration (should return 400 Bad Request)
    const dupRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user1Data),
    });
    logTest('Duplicate Registration Guard', dupRes.status === 400, `(Status: ${dupRes.status} expected 400)`);

    // 3. Test validation errors on registration (short password)
    const valRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'ab', email: 'invalid-email', password: '123' }),
    });
    logTest('Registration Validation Rules', valRes.status === 400, `(Status: ${valRes.status} expected 400)`);

    // 4. Test login (User 1)
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user1Data.email, password: user1Data.password }),
    });
    const loginData = await loginRes.json();
    logTest('Login User 1', loginRes.status === 200 && loginData.success && !!loginData.token, `(Status: ${loginRes.status})`);

    // 5. Test protected route access without token (should return 401 Unauthorized)
    const noAuthRes = await fetch(`${BASE_URL}/auth/profile`, { method: 'GET' });
    logTest('Protected Route Missing Token Guard', noAuthRes.status === 401, `(Status: ${noAuthRes.status} expected 401)`);

    // 6. Test protected route access with token (User 1 profile)
    const profileRes = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${user1Token}` },
    });
    const profileData = await profileRes.json();
    logTest('Fetch Profile with Token', profileRes.status === 200 && profileData.username === user1Data.username);

    // 7. Update profile metrics
    const updateProfileRes = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user1Token}`
      },
      body: JSON.stringify({ name: 'User One', phone: '1234567890', avatar: 'https://avatar.com/u1.png' }),
    });
    const updateProfileData = await updateProfileRes.json();
    logTest('Update Profile Metrics', updateProfileRes.status === 200 && updateProfileData.name === 'User One' && updateProfileData.phone === '1234567890');

    // 8. Update password (Safe verification of old password first)
    const updatePwRes = await fetch(`${BASE_URL}/auth/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user1Token}`
      },
      body: JSON.stringify({ currentPassword: 'wrongPassword', newPassword: 'newSecurePassword123' }),
    });
    logTest('Password Update Verification Guard (Invalid old password)', updatePwRes.status === 400, `(Status: ${updatePwRes.status} expected 400)`);

    const updatePwSuccessRes = await fetch(`${BASE_URL}/auth/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user1Token}`
      },
      body: JSON.stringify({ currentPassword: user1Data.password, newPassword: 'newSecurePassword123' }),
    });
    logTest('Password Update (Valid old password)', updatePwSuccessRes.status === 200, `(Status: ${updatePwSuccessRes.status} expected 200)`);
    // Revert password change for next logins or just use user2 for listing ownership checks
    
    // 9. Register and Login User 2
    const register2Res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user2Data),
    });
    const register2Data = await register2Res.json();
    if (register2Res.status === 201) {
      user2Token = register2Data.token;
    }

    // 10. Create property listing (User 1)
    const validListing = {
      title: 'Beautiful Studio in San Francisco',
      description: 'A cozy glassmorphic studio with amazing views of the Golden Gate.',
      price: 150,
      city: 'San Francisco',
      country: 'United States',
      propertyType: 'Studio',
      imageUrls: ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6']
    };

    const createListingRes = await fetch(`${BASE_URL}/properties`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user1Token}`
      },
      body: JSON.stringify(validListing),
    });
    const createListingData = await createListingRes.json();
    logTest('Create Listing (User 1)', createListingRes.status === 201 && createListingData.success, `(Status: ${createListingRes.status})`);
    
    if (createListingRes.status === 201) {
      propertyId = createListingData.data._id;
    }

    // 11. Property Validation constraints check (missing price)
    const invalidListing = { ...validListing, price: -10 };
    const createInvalidRes = await fetch(`${BASE_URL}/properties`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user1Token}`
      },
      body: JSON.stringify(invalidListing),
    });
    logTest('Create Property Schema Validation Guard (Negative Price)', createInvalidRes.status === 400, `(Status: ${createInvalidRes.status} expected 400)`);

    // 12. Public Feed Read (no auth token required)
    const feedRes = await fetch(`${BASE_URL}/properties`);
    const feedData = await feedRes.json();
    logTest('Fetch Public Feed', feedRes.status === 200 && Array.isArray(feedData.data) && feedData.data.length > 0);

    // 13. Search Filtering by City
    const filterCityRes = await fetch(`${BASE_URL}/properties?city=San%20Francisco`);
    const filterCityData = await filterCityRes.json();
    const cityMatched = filterCityData.data.every(p => p.location.city.toLowerCase().includes('san francisco'));
    logTest('City Search Filter', filterCityRes.status === 200 && cityMatched && filterCityData.data.length > 0);

    // 14. Private Feed check (My Listings)
    const myListingsRes = await fetch(`${BASE_URL}/properties/my-listings`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${user1Token}` }
    });
    const myListingsData = await myListingsRes.json();
    const isOwnerVerified = myListingsData.data.every(p => p.owner._id === user1Id || p.owner === user1Id);
    logTest('Fetch Private Listings Feed', myListingsRes.status === 200 && isOwnerVerified && myListingsData.data.length > 0);

    // 15. Cross-user Update authorization check (User 2 attempts to edit User 1's listing)
    const crossUpdateRes = await fetch(`${BASE_URL}/properties/${propertyId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user2Token}`
      },
      body: JSON.stringify({ ...validListing, title: 'Hacked Title' }),
    });
    logTest('Cross-User Update Authorization Guard', crossUpdateRes.status === 403, `(Status: ${crossUpdateRes.status} expected 403)`);

    // 16. Owner Update check (User 1 updates own listing)
    const ownerUpdateRes = await fetch(`${BASE_URL}/properties/${propertyId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${user1Token}`
      },
      body: JSON.stringify({ ...validListing, title: 'Beautiful Refurbished Studio in SF' }),
    });
    const ownerUpdateData = await ownerUpdateRes.json();
    logTest('Owner Update Authorization Check', ownerUpdateRes.status === 200 && ownerUpdateData.data.title === 'Beautiful Refurbished Studio in SF');

    // 17. Cross-user Delete authorization check (User 2 attempts to delete User 1's listing)
    const crossDeleteRes = await fetch(`${BASE_URL}/properties/${propertyId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${user2Token}` }
    });
    logTest('Cross-User Delete Authorization Guard', crossDeleteRes.status === 403, `(Status: ${crossDeleteRes.status} expected 403)`);

    // 18. Owner Delete check (User 1 deletes own listing)
    const ownerDeleteRes = await fetch(`${BASE_URL}/properties/${propertyId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${user1Token}` }
    });
    logTest('Owner Delete Check', ownerDeleteRes.status === 200, `(Status: ${ownerDeleteRes.status} expected 200)`);

    // 19. Nonexistent database lookup lookup (Get property details after deletion)
    const notFoundRes = await fetch(`${BASE_URL}/properties/${propertyId}`);
    logTest('Get Nonexistent Listing Verification', notFoundRes.status === 404, `(Status: ${notFoundRes.status} expected 404)`);

  } catch (error) {
    console.error('Test script crashed with error:', error);
  }
};

// Wait 1.5s then run to ensure servers are ready when executed
setTimeout(runTests, 1500);
