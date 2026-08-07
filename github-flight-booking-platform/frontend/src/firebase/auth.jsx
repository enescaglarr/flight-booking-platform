import axios from "axios";

// FIX: the real Firebase Web API key was hardcoded here - replaced with an env var.
// (Firebase web API keys aren't traditionally secret - see Google's own docs - but
// this repo doesn't ship any real key regardless.)
const API_KEY = process.env.REACT_APP_FIREBASE_API_KEY;

export async function authenticate(mode, email, password) {
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:${mode}?key=${API_KEY}`;
  const response = await axios.post(url, {
    email: email,
    password: password,
    returnSecureToken: true,
  });

  const token = response.data.idToken;
  return token;
}

export function createUser(email, password) {
  return authenticate("signUp", email, password);
}

export function login(email, password) {
  return authenticate("signInWithPassword", email, password);
}
