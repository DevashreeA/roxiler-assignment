// frontend/src/api.js
const API = 'http://localhost:5000/api';

export async function signup(data){
  const r = await fetch(`${API}/auth/signup`, {
    method:'POST',
    headers:{'content-type':'application/json'},
    body: JSON.stringify(data)
  });
  return r.json();
}

export async function login(data){
  const r = await fetch(`${API}/auth/login`, {
    method:'POST',
    headers:{'content-type':'application/json'},
    body: JSON.stringify(data)
  });
  return r.json();
}

export async function getStores(token){
  const r = await fetch(`${API}/stores`, {
    headers: { 'authorization': 'Bearer ' + token }
  });
  return r.json();
}

export async function rateStore(token, storeId, body){
  const r = await fetch(`${API}/stores/${storeId}/rate`, {
    method:'POST',
    headers: { 'content-type':'application/json', 'authorization': 'Bearer ' + token },
    body: JSON.stringify(body)
  });
  return r.json();
}