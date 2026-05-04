const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

async function testUpload() {
  try {
    // 1. Login
    const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
      email: 'admin@bookstore.com',
      password: 'password'
    });
    const token = loginRes.data.token;
    console.log('Logged in, token:', token.substring(0, 20) + '...');

    // 2. Upload
    const formData = new FormData();
    // create a dummy file
    fs.writeFileSync('test.jpg', 'fake image content');
    formData.append('file', fs.createReadStream('test.jpg'));

    const uploadRes = await axios.post('http://localhost:8080/api/admin/upload', formData, {
      headers: {
        ...formData.getHeaders(),
        Authorization: `Bearer ${token}`
      }
    });

    console.log('Upload success:', uploadRes.data);
  } catch (error) {
    if (error.response) {
      console.error('Upload failed with status:', error.response.status);
      console.error('Response data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testUpload();
