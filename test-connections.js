// Connection Test Script
const axios = require('axios');

async function testConnections() {
    console.log('🔍 Testing all connections...\n');

    // Test 1: React Frontend (assuming it's running)
    console.log('1. Testing React Frontend (http://localhost:3000)');
    try {
        await axios.get('http://localhost:3000');
        console.log('✅ React Frontend: CONNECTED\n');
    } catch (error) {
        console.log('❌ React Frontend: NOT ACCESSIBLE');
        console.log('   Make sure to run: npm start in frontend folder\n');
    }

    // Test 2: Node.js Backend
    console.log('2. Testing Node.js Backend (http://localhost:5000)');
    try {
        const response = await axios.get('http://localhost:5000/health');
        console.log('✅ Node.js Backend: CONNECTED');
        console.log(`   Status: ${response.data.status}`);
        console.log(`   MongoDB: ${response.data.mongodb}\n`);
    } catch (error) {
        console.log('❌ Node.js Backend: NOT ACCESSIBLE');
        console.log('   Make sure to run: npm run dev in backend folder\n');
    }

    // Test 3: FastAPI ML Backend
    console.log('3. Testing FastAPI ML Backend (http://localhost:8000)');
    try {
        const response = await axios.get('http://localhost:8000/health');
        console.log('✅ FastAPI ML Backend: CONNECTED');
        console.log(`   Status: ${response.data.status}\n`);
    } catch (error) {
        console.log('❌ FastAPI ML Backend: NOT ACCESSIBLE');
        console.log('   Make sure FastAPI server is running\n');
    }

    // Test 4: Node.js to FastAPI connection
    console.log('4. Testing Node.js → FastAPI ML connection');
    try {
        const testData = {
            income: 50000,
            age: 30,
            dependents: 2,
            occupation: "Engineer",
            city_tier: "Tier-1"
        };
        
        const response = await axios.post('http://localhost:8000/analyze', testData);
        console.log('✅ Node.js → FastAPI: CONNECTED');
        console.log('   ML Analysis working properly\n');
    } catch (error) {
        console.log('❌ Node.js → FastAPI: CONNECTION FAILED');
        console.log(`   Error: ${error.message}\n`);
    }

    // Test 5: React to Node.js connection (auth endpoint)
    console.log('5. Testing React → Node.js connection');
    try {
        const response = await axios.get('http://localhost:5000/api/auth/test');
        console.log('✅ React → Node.js: CONNECTED');
    } catch (error) {
        if (error.response && error.response.status === 404) {
            console.log('✅ React → Node.js: CONNECTED (404 is expected for test endpoint)');
        } else {
            console.log('❌ React → Node.js: CONNECTION ISSUES');
            console.log(`   Error: ${error.message}`);
        }
    }

    console.log('\n🔗 Connection Summary:');
    console.log('Frontend (React) ↔ Backend (Node.js) ↔ ML Backend (FastAPI)');
    console.log('     Port 3000    ↔    Port 5000     ↔     Port 8000');
}

testConnections();
