import React, { useState } from 'react';

const Demo2 = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [details, setDetails] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullName = `${firstName} ${lastName}`

    try {
      const response = await fetch("https://68bfd0579c70953d96f09ce4.mockapi.io/register/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ firstName, lastName, fullName }),
      });

      const result = await response.json();
      console.log("Server response:", result);
      setDetails(result);

    } catch (error) {
      console.error("Error saving user:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
      type="text"
      placeholder='First Name'
      value={firstName}
      onChange={(e)=>setFirstName(e.target.value)}
      />
      <input
        type="text"
        placeholder="Last Name"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
      />
      <button type="submit">Save</button>
      <div>full Name: {details.fullName}</div>
    </form>
  );
};

export default Demo2;