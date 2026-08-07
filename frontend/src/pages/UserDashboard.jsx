import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import FlightInfoCard from "../components/FlightInfoCard";
import { getUserBalance, addToBalance } from "../api/balance";
import AddBalanceModal from "../components/AddBalanceModal";
import {
  getUpcomingFlights,
  getPreviousFlights,
  cancelFlight,
} from "../api/flight";

function UserDashboard() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const userName = localStorage.getItem("userName");
  const [balance, setBalance] = useState(null);
  const [selectedFlightType, setSelectedFlightType] =
    useState("Upcoming Flights");
  const [upcomingFlights, setUpcomingFlights] = useState([]);
  const [prevFlights, setPrevFlights] = useState([]);
  const [flights, setFlights] = useState([]);
  const [userRole, setUserRole] = useState(null);

  const fetchFlights = async () => {
    const authToken = localStorage.getItem("authToken");
    try {
      const now = new Date();
      const formattedDate = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(
        now.getHours()
      ).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(
        now.getSeconds()
      ).padStart(2, "0")}`;

      const upcomingFlightsData = await getUpcomingFlights(
        formattedDate,
        authToken
      );
      const previousFlightsData = await getPreviousFlights(
        formattedDate,
        authToken
      );

      const formatFlightData = (flightData) => {
        return flightData.flightdetails.map((flight) => ({
          date: flight.date_time.split(" ")[0].split("-").reverse().join("/"),
          time: `${flight.departure_time}-${flight.arrival_time}`,
          route: `${flight.source} - ${flight.destination}`,
          flightNumber: flight.flightNumber,
        }));
      };

      setUpcomingFlights(formatFlightData(upcomingFlightsData));
      setFlights(formatFlightData(upcomingFlightsData));
      setPrevFlights(formatFlightData(previousFlightsData));

      console.log("Upcoming Flights:", formatFlightData(upcomingFlightsData));
      console.log("Previous Flights:", formatFlightData(previousFlightsData));
    } catch (error) {
      console.error("Failed to fetch flights:", error);
    }
  };

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      navigate("/login");
    }
    else {


      const userRole = localStorage.getItem("userRole");
      setUserRole(userRole);
      console.log("authToken:", authToken);
      console.log("userRole Dashboard:", userRole);

      const fetchBalance = async () => {
        try {
          const result = await getUserBalance(authToken);
          setBalance(result.balance);
        } catch (error) {
          console.error("Failed to fetch balance:", error);
        }
      };

      if (userRole === "passenger") {
        fetchBalance();
      }
      fetchFlights();
    }
  }, []);

  const handleAddBalance = async (amount) => {
    const authToken = localStorage.getItem("authToken");
    try {
      const result = await addToBalance(authToken, amount);
      const newBalance = parseFloat(result.message.split(": ")[1]);
      setBalance(newBalance);
      toast.success("Balance added successfully!", { autoClose: 5000 });
    } catch (error) {
      console.error("Failed to add balance:", error);
      toast.error("Something went wrong, please try again.", {
        autoClose: 5000,
      });
    }
    setIsOpen(false);
  };

  const handleFlightSelection = (type) => {
    setSelectedFlightType(type);
    setFlights(type === "Upcoming Flights" ? upcomingFlights : prevFlights);
  };

  const handleBookFlightClick = () => {
    navigate("/book");
  };

  const handleSeeDetails = (flightNumber) => {
    navigate("/all-views", { state: { flightNumber: flightNumber } });
  };

  const handleCancelFlight = async (flightNumber) => {
    const authToken = localStorage.getItem("authToken");
    try {
      await cancelFlight(authToken, flightNumber);
      toast.success("Flight canceled successfully!", { autoClose: 5000 });
      // Optionally, you can refresh the flight list here
      fetchFlights();
    } catch (error) {
      console.error("Failed to cancel flight:", error);
      toast.error("Failed to cancel flight. Please try again.", {
        autoClose: 5000,
      });
    }
  };

  return (
    <div className="container mx-auto p-4">
      <ToastContainer />
      <div className="flex justify-between items-center my-4">
        <h1 className="text-3xl font-bold">Welcome, {userName}!</h1>
        {userRole === "passenger" && (
          <div>
            <button
              className="btn bg-jonquil hover:bg-jonquil-dark mr-2"
              onClick={handleBookFlightClick}
            >
              Book a Flight
            </button>
            <button
              className="btn bg-dune hover:bg-dune-dark"
              onClick={() => setIsOpen(true)}
            >
              Add to Balance
            </button>
            <AddBalanceModal
              isOpen={isOpen}
              onClose={() => setIsOpen(false)}
              onAddBalance={handleAddBalance}
            />
          </div>
        )}
      </div>
      <div className="flex justify-between items-center my-4">
        <details className="dropdown">
          <summary className="m-1 btn">{selectedFlightType}</summary>
          <ul className="p-2 shadow menu dropdown-content z-[1] bg-base-100 rounded-box w-52">
            <li onClick={() => handleFlightSelection("Upcoming Flights")}>
              <a className="btn btn-ghost">Upcoming Flights</a>
            </li>
            <li onClick={() => handleFlightSelection("Previous Flights")}>
              <a className="btn btn-ghost">Previous Flights</a>
            </li>
          </ul>
        </details>
        {userRole === "passenger" && balance !== null && (
          <p>Remaining Balance: {balance} TL</p>
        )}
      </div>
      <hr />
      <h2 className="text-2xl font-semibold my-4">{selectedFlightType}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {flights.map((flight, index) => (
          <FlightInfoCard
            key={index}
            date={flight.date}
            time={flight.time}
            route={flight.route}
            onCancel={() => handleCancelFlight(flight.flightNumber)}
            onSeeDetails={() => handleSeeDetails(flight.flightNumber)}
            userRole={userRole}
          />
        ))}
      </div>
    </div>
  );
}

export default UserDashboard;