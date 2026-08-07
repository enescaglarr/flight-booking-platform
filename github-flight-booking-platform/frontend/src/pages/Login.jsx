import React, { useState } from "react";
import Header from "../components/Header";
import { createUser, login } from "../firebase/auth";
import { getSignUp, getUserRole } from "../api/fetch";
import { useNavigate } from "react-router-dom";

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
    <>
      <Header />
      <div className="flex justify-center items-center h-[calc(100vh-70px)]">
        <div className="min-w-96 w-1/3 max-w-2xl p-10 shadow-lg bg-white rounded-md border-2 border-dune">
          <h1 className="text-center text-lg font-semibold">
            {isSignup ? "Signup" : "Login"}
          </h1>
          <hr className="mt-3" />
          <form onSubmit={handleLogin}>
            {isSignup && (
              <div className="mt-3">
                <label htmlFor="name" className="block text-base mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  required
                  minLength={2}
                  className="border w-full text-base px-2 py-1 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <label htmlFor="age" className="block text-base mb-2">
                  Age
                </label>
                <input
                  type="number"
                  min={18}
                  id="age"
                  required
                  className="border w-full text-base px-2 py-1 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                  placeholder="Enter your age"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
                <label htmlFor="gender" className="block text-base mb-2">
                  Gender
                </label>
                <select
                  id="gender"
                  required
                  className="border w-full text-base px-2 py-1 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="" disabled>
                    Select your gender
                  </option>
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>

                <label htmlFor="nationality" className="block text-base mb-2">
                  Nationality
                </label>
                <input
                  type="text"
                  id="nationality"
                  required
                  className="border w-full text-base px-2 py-1 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                  placeholder="Enter your nationality"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                />
              </div>
            )}
            <div className="mt-3">
              <label htmlFor="username" className="block text-base mb-2">
                E-Mail
              </label>
              <input
                type="email"
                id="username"
                required
                minLength={4}
                className="border w-full text-base px-2 py-1 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                placeholder="Enter your e-mail"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="mt-3">
              <label htmlFor="password" className="block text-base mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                required
                minLength={6}
                className="border w-full text-base px-2 py-1 focus:outline-none focus:ring-0 focus:border-gray-400 bg-white rounded-md mb-2"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="flex justify-between items-center mt-6">
              <button type="submit" className="btn btn-primary flex-1 mr-3">
                {isSignup ? "Sign Up" : "Login"}
              </button>
              <button type="button" onClick={toggleForm} className="btn">
                {isSignup ? "Login" : "Sign Up"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default LoginSignup;
