import { useState } from 'react';
import '../Design/StartPage.css';
import { useNavigate } from 'react-router-dom';

const Welcom = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const navigate = useNavigate()

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const fullName = `${firstName} ${lastName}`
    try {
      const response = await fetch("http://74.235.80.66:8089/api/v1/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email })
      })

      const result = await response.json();
      console.log("response", result);

      navigate("/login")

    } catch (error) {
      alert(error);
    }

  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="First Name"
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
      />
      <br />
      <input
        type="text"
        placeholder="Last Name"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
      />
      <br />
      <input
        type="email"
        placeholder="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br />
      <button>Send</button>
    </form>
  )
}

export default Welcom;
