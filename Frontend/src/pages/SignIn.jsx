import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import "../styles/SignIn.css";
// SignIn Component
function SignIn() {
  let [formData, setFormData] = useState({ email: "", password: "" });
  let { email, password } = formData;
  let [message, setMessage] = useState("");
  let [loader, setLoader] = React.useState(false);
  let navigate = useNavigate();
  // Run Function On Submit Button
  let handleSubmit = async (e) => {
    e.preventDefault(); // To prevent the page refresh
    if (!email || !password) {
      setMessage("All Fields Are Required!");
      return;
    }
    setMessage("");
    await checkUser(formData);
  }
  // Check The SignIn History
  async function checkUser(formData) {
    try {
      // POST The Form Data To The Backend
      setLoader(true);
      let response = await fetch("https://campus-collab-backend-gtph.onrender.com/api/signin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })
      let data = await response.json();
      console.log(data.user);
      // Handle backend errors first
      if (!response.ok) {
        setMessage(data.message || data.error || "Invalid email or password.");
        return;
      }
      // After successful signin
      localStorage.setItem("userId", data.user.id);
      localStorage.setItem("userToken", data.token);
      localStorage.setItem("username", data.user.username);
      localStorage.setItem("userEmail", data.user.email);
      localStorage.setItem("profileCompleted", data.user.profileCompleted);
      setMessage(data.message);
      alert(data.message);
      // Navigate based on profile completion status
      if (data.user.profileCompleted) {
        navigate("/dashboard");
      }
      else {
        navigate("/create-profile");
      }
      return;
    } catch (error) { // Display the error 
      setMessage(error.message);
      return;
    }
    finally {
      setLoader(false);
    }
  }
  return (
    <>
      <div className="login-container">
        <form className="login-form" onSubmit={handleSubmit}>
          <legend className="legend">Sign In</legend>
          <div className="form-group">
            <label htmlFor="email">Email : </label>
            <input type="email" placeholder="Ex :- abc@gmail.com" value={formData.email} name="email" onChange={(e) =>
              setFormData({ ...formData, [e.target.name]: e.target.value })} />
          </div>
          <div className='form-group'>
            <label htmlFor="password">Password : </label>
            <input type="password" placeholder="Enter Your Password Here..." value={formData.password}
              name="password" id="password"
              onChange={(e) => setFormData({ ...formData, [e.target.name]: e.target.value })} />
          </div>
          <button type="submit" disabled={loader}>
            {loader ? (
              <>
                <span className="spinner"></span>
              </>) : <span className='sign-In-Btn'>Register</span>}
          </button>
          <span className='register-here-link'>Or Don't Have Account ? <Link to="/register">Register Here</Link></span>
          {message.length > 0 && (
            <div className="error-message">
              {message}
            </div>
          )}
        </form>
      </div>
    </>
  )
}

export default SignIn;