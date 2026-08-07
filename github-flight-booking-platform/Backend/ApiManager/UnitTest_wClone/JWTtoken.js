const axios = require("axios");

const API_KEY = process.env.API_KEY;

async function authenticate(mode, email, password) {
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:${mode}?key=${API_KEY}`;
  try {
    const response = await axios.post(url, {
      email: email,
      password: password,
      returnSecureToken: true,
    });
    const token = response.data.idToken;
    return token; // Return token inside the try block
  } catch (error) {
    console.error('Error:', error.response.data);
    throw error; // Rethrow the error to be caught by the caller if needed
  }
}

module.exports = { authenticate };
