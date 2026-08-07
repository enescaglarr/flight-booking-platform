import React, { useState } from "react";
import Header from "../components/Header";
import { createUser, login } from "../firebase/auth";
import { getSignUp, getUserRole } from "../api/fetch";
import { useNavigate } from "react-router-dom";
import loginBackground from "../assets/login-background.jpg";

function LoginSignup() {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [nationality, setNationality] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      let token;
      if (isSignup) {
        token = await createUser(username, password);
        // storeToken(token);

        await getSignUp(token, name, age, gender, nationality, username);
        console.log("Signup successful");
        navigate(0);

      } else {
        token = await login(username, password);
        storeToken(token);
        const userData = await userRole(token);
        const { role, name } = userData;


        localStorage.setItem("userRole", role);
        localStorage.setItem("userName", name);
        console.log("User name:", name);
        //console.log("Login with:", username, password);

        console.log("Login successful");
        handleRedirect(role);
      }
    } catch (error) {
      console.error("Error during login/signup:", error);
    }
  };

  function storeToken(token) {
    localStorage.setItem("authToken", token);
  }

  async function userRole(token) {
    try {
      const userRole = await getUserRole(token);
      console.log("User role:", userRole);
      return userRole;
    } catch (error) {
      console.error("Error getting user role:", error);
    }
  }

  function handleRedirect(role) {
    if (role === "admin") {
      navigate("/admin");
    } else if (["crew", "passenger", "pilot"].includes(role)) {
      navigate("/user-dashboard", { state: { role: role } });
    } else {
      console.error("Unknown role:", role);
    }
  }

  const toggleForm = () => {
    setIsSignup(!isSignup);
    setName(""); // for resetting the name
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat bg-fixed"
      style={{ backgroundImage: `url(${loginBackground})` }}
    >
      <Header transparent />
      <div className="flex-1 flex justify-center items-center pt-4 pb-20">
        <div className="min-w-96 w-1/3 max-w-2xl p-8 shadow-2xl bg-white/80 backdrop-blur-md rounded-2xl border border-white/40">
          <h1 className="text-center text-lg font-semibold">
            {isSignup ? "Signup" : "Login"}
          </h1>
          <hr className="mt-2" />
          <form onSubmit={handleLogin}>
            {isSignup && (
              <div className="mt-2 grid grid-cols-2 gap-x-3">
                <div>
                  <label htmlFor="name" className="block text-sm mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    minLength={2}
                    className="border w-full text-sm px-2 py-1.5 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="age" className="block text-sm mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    min={18}
                    id="age"
                    required
                    className="border w-full text-sm px-2 py-1.5 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                    placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="gender" className="block text-sm mb-1">
                    Gender
                  </label>
                  <select
                    id="gender"
                    required
                    className="border w-full text-sm px-2 py-1.5 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="nationality" className="block text-sm mb-1">
                    Nationality
                  </label>
                  <input
                    type="text"
                    id="nationality"
                    required
                    className="border w-full text-sm px-2 py-1.5 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                    placeholder="Nationality"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                  />
                </div>
              </div>
            )}
            <div className="mt-2">
              <label htmlFor="username" className="block text-sm mb-1">
                E-Mail
              </label>
              <input
                type="email"
                id="username"
                required
                minLength={4}
                className="border w-full text-sm px-2 py-1.5 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                placeholder="Enter your e-mail"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="mt-2">
              <label htmlFor="password" className="block text-sm mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                required
                minLength={6}
                className="border w-full text-sm px-2 py-1.5 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="flex justify-between items-center mt-4">
              <button
                type="submit"
                className="btn btn-primary text-white border-none flex-1 mr-3"
              >
                {isSignup ? "Sign Up" : "Login"}
              </button>
              <button
                type="button"
                onClick={toggleForm}
                className="btn btn-outline btn-primary bg-white"
              >
                {isSignup ? "Login" : "Sign Up"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginSignup;
