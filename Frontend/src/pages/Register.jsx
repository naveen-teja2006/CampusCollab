import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
// import "../styles/Register.css";
function Register() {
  let [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const { username, email, password } = formData;
  let [loader, setLoader] = React.useState(false);
  let [error, setError] = useState("");
  let navigate = useNavigate();
  // Handle The Register Form Submission
  let handleSubmit = async (e) => {
    e.preventDefault(); // To Prevent The Page Refresh
    // Check the validation of the form 
    if (!username || !email || !password) {
      setError("All Fields Are Required!");
      return;
    }
    setError("");
    await addUser(formData);
  }
  // Register The User
  async function addUser(formData) {
    try {
      setLoader(true);
      let response = await fetch("https://campus-collab-backend-gtph.onrender.com/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })
      // Actual data
      let data = await response.json();
      if (!response.ok) {
        setError(data.message);
        return;
      }
      setError("");
      alert("User Registered Succesfully");
      navigate("/signin");
    } catch (error) {
      setError("Internal Server Error");
      return;
    }
    finally {
      setLoader(false);
      return;
    }
  }
  return (
    <>
      <div className="login-container">
        <form className="login-form" onSubmit={handleSubmit}>
          <legend className="legend">Register</legend>
          <div className='form-group'>
            <label htmlFor="username">Name : </label>
            <input type="text" placeholder="Enter Your Name Here..." value={formData.username} name="username" onChange={(e) =>
              setFormData({ ...formData, [e.target.name]: e.target.value })} />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email : </label>
            <input type="email" placeholder="Ex :- abc@gmail.com" value={formData.email} name="email" onChange={(e) =>
              setFormData({ ...formData, [e.target.name]: e.target.value })} />
          </div>
          <div className='form-group'>
            <label htmlFor="password">Password : </label>
            <input type="password" placeholder="Enter Your Password Here..." value={formData.password} name="password" id="password" onChange={(e) =>
              setFormData({ ...formData, [e.target.name]: e.target.value })} />
          </div>
          {/* <button type="submit" disabled={loader}>
            {loader ? (
              <>
                <span className="spinner"></span> <span> Sending Mail...</span>
              </>
            ) : "Send Mail"}
          </button> */}
          <button type="submit" disabled={loader}>
            {loader ? (
              <>
                <span className="spinner"></span>
              </>) : <span className='sign-In-Btn'>Register</span>}
          </button>
          <span className='register-here-link'>Or If You Have An Account ? <Link to="/signin">Sign In</Link></span>
          <h3 className='error-message'>{error}</h3>
        </form>
      </div>
    </>
  )
}

export default Register;