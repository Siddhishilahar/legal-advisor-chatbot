import React, { useState, useEffect } from "react";
import axios from "axios";
import "./LoginPage.css";

const LoginPage = ({ onLogin, onGuestMode }) => {
    const [formData, setFormData] = useState({
        username: "",
        password: "",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [message, setMessage] = useState("");
    const [isRegisterMode, setIsRegisterMode] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsVisible(true), 1000);
        return () => clearTimeout(timer);
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.username && formData.password) {
            setIsLoading(true);
            setMessage("");
            
            try {
                const endpoint = isRegisterMode ? "/api/register" : "/api/login";
                const res = await axios.post(`http://localhost:5000${endpoint}`, {
                    username: formData.username,
                    password: formData.password,
                });

                if (isRegisterMode) {
                    setMessage(res.data.message || "User registered successfully!");
                    setFormData({ username: "", password: "" });
                    // Automatically switch to login mode after successful registration
                    setTimeout(() => {
                        setIsRegisterMode(false);
                        setMessage("Registration successful! Please login with your credentials.");
                    }, 2000);
                } else {
                    // Handle successful login
                    setMessage(res.data.message || "Login successful!");
                    // Call onLogin with the form data
                    if (onLogin) {
                        await onLogin(formData);
                    }
                }
            } catch (error) {
                console.error(`${isRegisterMode ? 'Registration' : 'Login'} error:`, error);
                
                let errorMessage = `Failed to ${isRegisterMode ? "register" : "login"}`;
                
                if (error.response) {
                    // Server responded with error status
                    errorMessage = error.response.data?.message || 
                                 error.response.data?.error || 
                                 `Server error: ${error.response.status}`;
                } else if (error.request) {
                    // Request was made but no response received
                    errorMessage = "Unable to connect to server. Please check if the server is running.";
                } else {
                    // Something else happened
                    errorMessage = error.message || errorMessage;
                }
                
                setMessage(errorMessage);
            } finally {
                setIsLoading(false);
            }
        }
    };

    const toggleMode = () => {
        setIsRegisterMode(!isRegisterMode);
        setMessage("");
        setFormData({ username: "", password: "" });
    };

    return (
        <div className={`login-page ${isVisible ? "visible" : ""}`}>
            <div className="login-container">
                <div className="login-header">
                    <div className="logo">
                        <span className="logo-icon">⚖️</span>{" "}
                        <span className="logo-text">Legal Advisor</span>{" "}
                    </div>{" "}
                    <h2>{isRegisterMode ? "Create Account" : "Welcome Back"}</h2>{" "}
                </div>{" "}
                <form onSubmit={handleSubmit} className="login-form">
                    <div className="form-group">
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Username"
                            required
                        />
                    </div>{" "}
                    <div className="form-group">
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Password"
                            required
                        />
                    </div>{" "}
                    <button
                        type="submit"
                        className="login-button"
                        disabled={isLoading}
                    >
                        {" "}
                        {isLoading 
                            ? (isRegisterMode ? "Registering..." : "Logging in...") 
                            : (isRegisterMode ? "Register" : "Login")
                        }{" "}
                    </button>{" "}
                    <button
                        type="button"
                        className="toggle-mode-button"
                        onClick={toggleMode}
                    >
                        {isRegisterMode 
                            ? "Already have an account? Login" 
                            : "Don't have an account? Register"
                        }
                    </button>{" "}
                    <button
                        type="button"
                        className="guest-button"
                        onClick={onGuestMode}
                    >
                        Continue as Guest{" "}
                    </button>{" "}
                    {message && <p className="message">{message}</p>}{" "}
                </form>{" "}
            </div>{" "}
        </div>
    );
};

export default LoginPage;