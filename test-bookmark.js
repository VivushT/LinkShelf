// Simple test to check bookmark creation
const fetch = require('node-fetch');

async function testBookmarkCreation() {
  try {
    // First login to get a token
    const loginResponse = await fetch('http://localhost:5001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });

    if (!loginResponse.ok) {
      console.log('Login failed:', await loginResponse.text());
      return;
    }

    const loginData = await loginResponse.json();
    console.log('Login successful, token:', loginData.token ? 'received' : 'missing');

    // Now try to create a bookmark
    const bookmarkResponse = await fetch('http://localhost:5001/api/bookmarks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loginData.token}`
      },
      body: JSON.stringify({
        name: 'Test Bookmark',
        url: 'https://example.com',
        category: 'Test'
      })
    });

    const bookmarkData = await bookmarkResponse.text();
    console.log('Bookmark creation response:', bookmarkData);
    console.log('Status:', bookmarkResponse.status);

  } catch (error) {
    console.error('Test error:', error.message);
  }
}

testBookmarkCreation();
