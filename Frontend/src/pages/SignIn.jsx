// import React, { useState } from 'react';
// import { Link, useNavigate } from "react-router-dom";
// import "../styles/SignIn.css";
// // SignIn Component
// function SignIn() {
//   let [formData, setFormData] = useState({ email: "", password: "" });
//   let { email, password } = formData;
//   let [message, setMessage] = useState("");
//   let [loader, setLoader] = React.useState(false);
//   let navigate = useNavigate();
//   // Run Function On Submit Button
//   let handleSubmit = async (e) => {
//     e.preventDefault(); // To prevent the page refresh
//     if (!email || !password) {
//       setMessage("All Fields Are Required!");
//       return;
//     }
//     setMessage("");
//     await checkUser(formData);
//   }
//   // Check The SignIn History
//   async function checkUser(formData) {
//     try {
//       // POST The Form Data To The Backend
//       setLoader(true);
//       let response = await fetch("https://campus-collab-backend-gtph.onrender.com/api/signin", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         },
//         body: JSON.stringify(formData)
//       })
//       let data = await response.json();
//       console.log(data.user);
//       // Handle backend errors first
//       if (!response.ok) {
//         setMessage(data.message || data.error || "Invalid email or password.");
//         return;
//       }
//       // After successful signin
//       localStorage.setItem("userId", data.user.id);
//       localStorage.setItem("userToken", data.token);
//       localStorage.setItem("username", data.user.username);
//       localStorage.setItem("userEmail", data.user.email);
//       localStorage.setItem("profileCompleted", data.user.profileCompleted);
//       setMessage(data.message);
//       alert(data.message);
//       // Navigate based on profile completion status
//       if (data.user.profileCompleted) {
//         navigate("/dashboard");
//       }
//       else {
//         navigate("/create-profile");
//       }
//       return;
//     } catch (error) { // Display the error 
//       setMessage(error.message);
//       return;
//     }
//     finally {
//       setLoader(false);
//     }
//   }
//   return (
//     <>
//       <div className="login-container">
//         <form className="login-form" onSubmit={handleSubmit}>
//           <legend className="legend">Sign In</legend>
//           <div className="form-group">
//             <label htmlFor="email">Email : </label>
//             <input type="email" placeholder="Ex :- abc@gmail.com" value={formData.email} name="email" onChange={(e) =>
//               setFormData({ ...formData, [e.target.name]: e.target.value })} />
//           </div>
//           <div className='form-group'>
//             <label htmlFor="password">Password : </label>
//             <input type="password" placeholder="Enter Your Password Here..." value={formData.password}
//               name="password" id="password"
//               onChange={(e) => setFormData({ ...formData, [e.target.name]: e.target.value })} />
//           </div>
//           <button type="submit" disabled={loader}>
//             {loader ? (
//               <>
//                 <span className="spinner"></span>
//               </>) : <span className='sign-In-Btn'>Sign In</span>}
//           </button>
//           <span className='register-here-link'>Or Don't Have Account ? <Link to="/register">Register Here</Link></span>
//           {message.length > 0 && (
//             <div className="error-message">
//               {message}
//             </div>
//           )}
//         </form>
//       </div>
//     </>
//   )
// }

// export default SignIn;












import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import "../styles/SignIn.css";

function SignIn() {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loginMode, setLoginMode] = useState("password");

  const [message, setMessage] = useState("");
  const [loader, setLoader] = useState(false);

  const navigate = useNavigate();

  const API_URL =
    "https://campus-collab-backend-gtph.onrender.com/api/signin";

  // Common function for both login methods
  const handleSuccessfulLogin = (data) => {
    localStorage.setItem("userId", data.user.id);
    localStorage.setItem("userToken", data.token);
    localStorage.setItem("username", data.user.username);
    localStorage.setItem("userEmail", data.user.email);
    localStorage.setItem(
      "profileCompleted",
      data.user.profileCompleted
    );

    alert(data.message);

    if (data.user.profileCompleted) {
      navigate("/dashboard");
    } else {
      navigate("/create-profile");
    }
  };

  // Password Login
  const handlePasswordLogin = async (e) => {
    e.preventDefault();

    const { email, password } = formData;

    if (!email || !password) {
      setMessage("All Fields Are Required!");
      return;
    }

    try {
      setLoader(true);
      setMessage("");

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          data.message || data.error || "Invalid email or password."
        );
        return;
      }

      handleSuccessfulLogin(data);

    } catch (error) {
      setMessage("Something went wrong. Please try again.");
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  // Send OTP to Email
  const handleSendOtp = async () => {
    if (!formData.email) {
      setMessage("Please enter your email address.");
      return;
    }

    try {
      setLoader(true);
      setMessage("");

      const response = await fetch(`${API_URL}/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: formData.email
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || data.error || "Unable to send OTP.");
        return;
      }

      setOtpSent(true);
      setMessage(data.message || "OTP sent! Please check your email.");

    } catch (error) {
      setMessage("Failed to send OTP. Please try again.");
      console.error(error.message);
    } finally {
      setLoader(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      setMessage("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoader(true);
      setMessage("");
      const response = await fetch(`${API_URL}/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: formData.email,
          otp: otp
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || data.error || "Invalid OTP.");
        return;
      }

      handleSuccessfulLogin(data);

    } catch (error) {
      setMessage("OTP verification failed. Please try again.");
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="login-container">
      <form
        className="login-form"
        onSubmit={
          loginMode === "password"
            ? handlePasswordLogin
            : handleVerifyOtp
        }
      >
        <legend className="legend">Sign In</legend>

        {/* Login Mode Selection */}
        <div className="login-options">
          <button
            type="button"
            className={loginMode === "password" ? "active-login" : ""}
            onClick={() => {
              setLoginMode("password");
              setOtpSent(false);
              setOtp("");
              setMessage("");
            }}
            disabled={loader}
          >
            Password Login
          </button>

          <button
            type="button"
            className={loginMode === "otp" ? "active-login" : ""}
            onClick={() => {
              setLoginMode("otp");
              setOtpSent(false);
              setOtp("");
              setMessage("");
            }}
            disabled={loader}
          >
            Email OTP Login
          </button>
        </div>

        {/* Email Input */}
        <div className="form-group">
          <label htmlFor="email">Email:</label>

          <input
            type="email"
            id="email"
            name="email"
            placeholder="Ex :- abc@gmail.com"
            value={formData.email}
            onChange={(e) => {
              setFormData({
                ...formData,
                email: e.target.value
              });
              setOtpSent(false);
              setOtp("");
            }}
            disabled={loader || otpSent}
            required
          />
        </div>

        {/* Password Login */}
        {loginMode === "password" && (
          <div className="form-group">
            <label htmlFor="password">Password:</label>

            <input
              type="password"
              placeholder="Enter Your Password Here..."
              value={formData.password}
              name="password"
              id="password"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  password: e.target.value
                })
              }
              required
            />
          </div>
        )}

        {/* OTP Login */}
        {loginMode === "otp" && (
          <>
            {!otpSent ? (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loader}
              >
                {loader ? "Sending OTP..." : "Send OTP"}
              </button>
            ) : (
              <>
                <div className="form-group">
                  <label htmlFor="otp">Enter OTP:</label>

                  <input
                    type="text"
                    id="otp"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    maxLength="6"
                    inputMode="numeric"
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, ""))
                    }
                    required
                  />
                </div>

                <button type="submit" disabled={loader}>
                  {loader ? "Verifying..." : "Verify OTP & Sign In"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setMessage("");
                  }}
                  disabled={loader}
                >
                  Change Email
                </button>
              </>
            )}
          </>
        )}

        {/* Password Login Button */}
        {loginMode === "password" && (
          <button type="submit" disabled={loader}>
            {loader ? (
              <span className="spinner"></span>
            ) : (
              <span className="sign-In-Btn">Sign In</span>
            )}
          </button>
        )}

        <span className="register-here-link">
          Or Don't Have Account? <Link to="/register">Register Here</Link>
        </span>

        {message.length > 0 && (
          <div className="error-message">
            {message}
          </div>
        )}

      </form>
    </div>
  );
}

export default SignIn;