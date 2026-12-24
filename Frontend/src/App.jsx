import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Register from "./pages/Register";
import SignIn from "./pages/SignIn";
import Home from "./pages/Home";
import SplashScreen from "./pages/SplashScreen";
import Profile from "./pages/Profile";
import "./styles/App.css";
import MyProfile from "./pages/MyProfile";
import Dashboard from "./pages/Dashboard";
import ExploreProjects from "./pages/ExploreProjects";
import CreateProject from "./pages/CreateProject";
import ProjectDetails from "./pages/ProjectDetails";
import MyProjects from "./pages/MyProjects";
import MyApplications from "./pages/MyApplications";
import ProjectApplications from "./pages/ProjectApplications";
import TeamMembers from "./pages/TeamMembers.jsx";
import EditProfile from "./pages/EditProfile.jsx";
let root = ReactDOM.createRoot(document.getElementById("root"));
function App() {
  // For setting timeout for the splash screen
  let [splashScreen, setSplashScreen] = React.useState(true);
  React.useEffect(() => {
    let splashScreenTime = setTimeout(() => {
      setSplashScreen(false);
    }, 3000);
    return () => clearTimeout(splashScreenTime)
  }, []);
  if (splashScreen) {
    return <SplashScreen />
  }
  return (
    <>
      <div className="layout">
        <div className="navbar-layout">
        </div>
        <div className="pages-layout">
          <Routes>
            <Route path="/" element={<Register />}></Route>
            <Route path="/register" element={<Register />}></Route>
            <Route path="/signin" element={<SignIn />}></Route>
            <Route path="/create-profile" element={<Profile />}></Route>
            <Route path="/dashboard" element={<Dashboard />}></Route>
            <Route path="/profile/me" element={<MyProfile />}></Route>
            <Route path="/explore-projects" element={<ExploreProjects />}></Route>
            <Route path="/create-project" element={<CreateProject />}></Route>
            <Route path="/projects/:id" element={<ProjectDetails />}></Route>
            <Route path="/my-projects" element={<MyProjects />}></Route>
            <Route path="/my-applications" element={<MyApplications />}></Route>
            <Route
              path="/project-applications/:projectId"
              element={<ProjectApplications />}
            />
            <Route
              path="/teammembers"
              element={<TeamMembers />}
            />
            <Route path="/profile/edit" element={<EditProfile />}></Route>
          </Routes>
        </div>
      </div>
    </>
  )
};
root.render(<BrowserRouter><App /></BrowserRouter>);