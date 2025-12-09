// frontend/src/App.js
import React, { useState, useEffect } from 'react';
import { signup, login, getStores, rateStore } from './api';

function App(){
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [name,setName] = useState('');
  const [address,setAddress] = useState('');
  const [stores,setStores] = useState([]);

  useEffect(()=>{
    if(token) loadStores();
  },[token]);

  async function handleSignup(e){
    e.preventDefault();
    const res = await signup({ name, email, password, address });
    alert(res.message || 'Signed up');
  }

  async function handleLogin(e){
    e.preventDefault();
    const res = await login({ email, password });
    if(res.token){
      localStorage.setItem('token', res.token);
      setToken(res.token);
      alert('Logged in');
      loadStores(res.token);
    } else {
      alert(res.message || 'Login failed');
    }
  }

  async function loadStores(tok){
    const t = tok || token;
    const list = await getStores(t);
    setStores(list);
  }

  async function submitRating(storeId, score){
    const res = await rateStore(token, storeId, { score, comment: '' });
    alert(res.message || 'Done');
    loadStores();
  }

  return (
    <div style={{padding:20}}>
      {!token ? (
        <>
          <h2>Signup</h2>
          <form onSubmit={handleSignup}>
            <input required placeholder="Name" value={name} onChange={e=>setName(e.target.value)} /><br/>
            <input required placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /><br/>
            <input placeholder="Address" value={address} onChange={e=>setAddress(e.target.value)} /><br/>
            <input required placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><br/>
            <button>Signup</button>
          </form>

          <h2>Login</h2>
          <form onSubmit={handleLogin}>
            <input required placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /><br/>
            <input required placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><br/>
            <button>Login</button>
          </form>
        </>
      ) : (
        <>
          <h2>Stores</h2>
          <button onClick={()=>{localStorage.removeItem('token'); setToken(''); setStores([])}}>Logout</button>
          <ul>
            {stores.map(s=>(
              <li key={s.id} style={{marginBottom:12}}>
                <b>{s.name}</b> — {s.address}<br/>
                Overall Rating: {s.overallRating || 'N/A'} | Your Rating: {s.userRating || 'N/A'} | Ratings: {s.ratingsCount}
                <div style={{marginTop:6}}>
                  Rate:
                  {[1,2,3,4,5].map(n => (
                    <button key={n} style={{marginLeft:6}} onClick={()=>submitRating(s.id, n)}>{n}</button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default App;