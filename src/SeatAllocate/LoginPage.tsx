import { useState } from 'react'
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate()

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    console.log("user name", userName);
    console.log("password", password);
    const payload = { username: userName, password: password }
    try {
      const response = await fetch("http://74.235.80.66:8089/api/v1/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      console.log("response", result)

      if(result.statusCode===200){
        alert("Login Successful!");
navigate("/welcom")
      }
    
    
    }
    catch (error) {
      console.error("Error saving user:", error);
    }
  }
  return (
    <>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder='User Name'
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">send</button>

      </form>
    </>
  )

}

export default LoginPage;