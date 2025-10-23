import React, { useState } from 'react'

const SignIn = () => {
    const [userName, setUserName] = useState('');
const [password, setPassword] = useState('');
const handleSubmit = async (e: any) => {
  e.preventDefault();
  try {
    const response = await fetch("http://74.235.80.66:8089/api/v1/users/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userName, password }),
    });
  }
  catch (error) {
    console.error("Error saving user:", error);
  }
return (
  <form onSubmit={handleSubmit}>
  <input
  type="text"
  placeholder='User Name'
  value={userName}
  onChange={(e)=>setUserName(e.target.value)}
  />
  <input
    type="text"
    placeholder="Password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
  />
  <button type="submit">send</button>
  
</form>
  )
}
}

export default SignIn