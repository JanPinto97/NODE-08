// Use native fetch (Node 18+) or install node-fetch/axios
// Assuming Node 18+ is used, fetch is global. If not, use 'http' module which is verbose.
// Let's assume fetch is available or try to require it only if needed.

const run = async () => {
    try {
        const fetch = global.fetch || require('node-fetch');
        
        console.log('🧪 Starting basic functional test...');
        const URL = 'http://localhost:3000/api';

        // 1. REGISTER USER
        const testUser = `test_${Date.now()}`;
        console.log(`... Registering user ${testUser}`);
        const regRes = await fetch(`${URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: testUser, email: `${testUser}@test.com`, password: '123' })
        });
        
        if (!regRes.ok) throw new Error(`Register failed: ${regRes.statusText}`);
        console.log('✅ User registered (Role: user default)');

        // 2. LOGIN ADMIN (Created via create_admin.js)
        console.log('... Logging in as ADMIN');
        const loginRes = await fetch(`${URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'admin', password: 'admin123' })
        });

        if (!loginRes.ok) throw new Error(`Login failed: ${loginRes.statusText}`);
        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log('✅ Admin logged in. Token acquired.');

        // 3. CHECK PERMISSION (roles:manage)
        const permRes = await fetch(`${URL}/auth/check-permission`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ permission: 'roles:manage' })
        });
        const permData = await permRes.json();
        if (permData.hasPermission) {
            console.log('✅ Admin has roles:manage permission (Verified)');
        } else {
            console.error('❌ Admin permission check failed');
        }

        // 4. LIST ROLES (Protected)
        const rolesRes = await fetch(`${URL}/admin/roles`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (rolesRes.ok) {
            const roles = await rolesRes.json();
            console.log(`✅ Roles list fetched: ${roles.length} roles found.`);
        } else {
            console.error('❌ Failed to fetch roles');
        }

    } catch (e) {
        console.error('❌ Test Error:', e.message);
    }
};

run();
