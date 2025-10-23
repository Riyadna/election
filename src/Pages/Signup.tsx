import { useState } from 'react';
import '../Design/Signup.css';
import { useNavigate } from 'react-router-dom';

const Signup = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState('');
  const [confirmpassword, setConfirmPassword] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmpassword) {
      alert('Confirm password does not match!');
      return;
    }

    const data = { firstName, lastName, email, gender, password };

    try {
      const response = await fetch('http://localhost:8080/User/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to signup');

      const result = await response.json();

      setFirstName('');
      setLastName('');
      setEmail('');
      setGender('');
      setPassword('');
      setConfirmPassword('');

      if (result.message === "User signed up successfully") navigate("/");
    } catch (error: any) {
      alert(error.message || 'Something went wrong!');
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-box">
        <h1 className="signup-title">Sign Up</h1>
        <form onSubmit={handleSignup}>
          <div className="input-group">
            <label>First Name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Yatheentharan"
              required
            />
          </div>

          <div className="input-group">
            <label>Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Riyadna"
              required
            />
          </div>

          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="riya@gmail.com"
              required
            />
          </div>

          <div className="gender-group">
            <label>Gender</label>
            <div className="gender-options">
              <label className="gender-label">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={gender === 'female'}
                  onChange={(e) => setGender(e.target.value)}
                  required
                />
                Female
              </label>
              <label className="gender-label">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={gender === 'male'}
                  onChange={(e) => setGender(e.target.value)}
                />
                Male
              </label>
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••••"
              required
            />
          </div>

          <div className="input-group">
            <label>Confirm Password</label>
            <input
              type="password"
              value={confirmpassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="•••••••••"
              required
            />
          </div>

          <button type="submit" className="signup-btn">Sign Up</button>
        </form>

        <div className="login-link">
          <span>Already have an account? </span>
          <a href="/">Login</a>
        </div>
      </div>
    </div>
  );
};

export default Signup;
