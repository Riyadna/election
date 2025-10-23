import { useState } from 'react'

const ForgotPassword = () => {
    const [password, setPassword] = useState('');
    const [confirmpassword, setConfirmPassword] = useState('');
    const [email, setEmail] = useState('');

    const handlePassword = async (e: React.FormEvent<HTMLFormElement>) => {
        const data = { password, email };

        e.preventDefault();

        if (password !== confirmpassword) {
            alert("Password do not match");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/User/resetpassword", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!response.ok) {
                const errorResult = await response.json();
                alert(errorResult.error || "Failed to reset password");
                return;
            }


            const result = await response.json();
            alert(result.message || "Password reset Successful!");

            setEmail("");
            setPassword("");
            setConfirmPassword("");

        } catch (e: any) {
            alert("Something went wrong. Please try again.");
        }
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            width: '100vw',
            backgroundColor: '#778899',
            margin: 0,
        }}>
            <div style={{
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                padding: '0px 60px',
                borderRadius: '10px',
                boxShadow: '0 4px 10px rgba(0,0,0.5,0.5)',
                width: '300px',
                textAlign: 'center',
            }}>
                <div style={{ color: '#778899', fontSize: "40px", fontWeight: "bold" }}>
                    <p>Reset Password</p>
                </div>
                <form onSubmit={handlePassword}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#778899', textAlign: "center" }}>User Name</label>
                        <input
                            type="text"
                            placeholder="Enter username"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 10px',
                                border: '1px solid #8FBC8F',
                                borderRadius: '4px',
                                boxSizing: 'border-box',
                                backgroundColor: '#FFFAF0',
                                marginBottom: "20px",
                                color: "#2F4F4F"
                            }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#778899', textAlign: "center" }}>New Password</label>
                        <input
                            type="text"
                            placeholder="•••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 10px',
                                border: '1px solid #8FBC8F',
                                borderRadius: '4px',
                                boxSizing: 'border-box',
                                backgroundColor: '#FFFAF0',
                                marginBottom: "20px",
                                color: "#2F4F4F"
                            }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#778899', textAlign: "center" }}>Confirm Password</label>
                        <input
                            type="password"
                            placeholder="•••••••••"
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            value={confirmpassword}
                            style={{
                                width: '100%',
                                padding: '8px 10px',
                                border: '1px solid #8FBC8F',
                                borderRadius: '4px',
                                boxSizing: 'border-box',
                                backgroundColor: '#FFFAF0',
                                color: "#2F4F4F"
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        style={{
                            marginTop: "30px",
                            paddingTop: '10px',
                            color: 'white',
                            fontWeight: 'bold',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            transition: 'background-color 0.3s ease',
                            backgroundColor: "#778899",
                            marginBottom: "20px",
                            width: "300px"
                        }}
                    >
                        Reset
                    </button>
                </form>
                <div style={{ marginBottom: "30px" }}>
                    <span style={{ color: "#2F4F4F" }}>Go to Login? </span>
                    <a href="/" style={{ color: "#778899", textDecoration: "none", fontWeight: "bold", marginTop: "30px" }}>
                        Login
                    </a>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword