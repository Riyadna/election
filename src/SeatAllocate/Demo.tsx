import React, { useEffect, useState } from 'react';

const Demo = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const nameRes = await fetch("https://68bfd0579c70953d96f09ce4.mockapi.io/register/register");
        const nameData = await nameRes.json();

        if (Array.isArray(nameData)) {
          setUsers(nameData);
        } else {
          console.error("Unexpected API response:", nameData);
        }
      } catch (error) {
        console.error("Error fetching", error);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      <h3>User Names</h3>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.firstName} {user.lastName}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Demo;
