import React, {useState} from 'react';


export default function Login({ onLogin }){
const [user, setUser] = useState('admin');
const [pass, setPass] = useState('');
const handle = (e) => {
e.preventDefault();
// Hard-coded credentials: admin / password
if (user === 'admin' && pass === 'password') {
onLogin('hardcoded-token');
} else {
alert('invalid');
}
}
return (
<div className="login-screen">
<form className="login-box" onSubmit={handle}>
<h3>Sign in</h3>
<input value={user} onChange={e=>setUser(e.target.value)} placeholder="username" />
<input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="password" />
<button type="submit">Sign In</button>
<div style={{marginTop:10,fontSize:12}}>use <b>admin</b> / <b>password</b></div>
</form>
</div>
);
}