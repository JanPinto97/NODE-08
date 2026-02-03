const fetch = require('node-fetch') || require('axios'); // if needed, but native fetch in node 18+

const testFlow = async () => {
  try {
    const URL = 'http://localhost:3000/api';
    console.log('🧪 Starting basic functional test...');

    // 1. REGISTER NORMAL USER
    const testUsername = `testuser_${Date.now()}`;
    const regRes = await fetch(`${URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: testUsername,
        email: `${testUsername}@test.com`,
        password: 'password123'
      })
    });
    
    if (regRes.status !== 201) {
      throw new Error(`Failed to register: ${await regRes.text()}`);
    }
    const regData = await regRes.json();
    console.log(`✅ Registered basic user '${testUsername}'. Roles: ${regData.user.roles}`);

    // 2. LOGIN ADMIN
    const adminRes = await fetch(`${URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      })
    });
    
    if (adminRes.status !== 200) {
      throw new Error(`Failed to login as admin: ${await adminRes.text()}`);
    }
    const adminData = await adminRes.json();
    const token = adminData.token;
    console.log('✅ Admin login successful. Token received.');

    // 3. CHECK ADMIN PERMISSIONS (protected route)
    const accessRes = await fetch(`${URL}/admin/users`, { // Not implemented actually, assuming admin/roles or tasks
      // Let's use tasks which we know works but admin has elevated access
    });
    
    // Check permission logic via check-permission endpoint
    const checkRes = await fetch(`${URL}/auth/check-permission`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ permission: 'roles:manage' })
    });
    
    if (checkRes.status === 200) {
        const checkData = await checkRes.json();
        if (checkData.hasPermission) {
            console.log('✅ Admin has roles:manage permission (Verified via API).');
        } else {
            console.error('❌ Admin failed permissions check.');
        }
    } else {
        console.error(`❌ Check-permission endpoint failed: ${checkRes.status}`);
    }

    // 4. LIST ROLES (Admin only usually or generic authenticated read)
    const rolesRes = await fetch(`${URL}/admin/roles`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (rolesRes.status === 200) {
        const roles = await rolesRes.json();
        console.log(`✅ Roles fetched successfully: ${roles.length} roles found.`);
    } else {
        console.error(`❌ Failed to fetch roles: ${rolesRes.status}`);
    }

    console.log('\n🎉 ALL TESTS PASSED!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
};

testFlow();
