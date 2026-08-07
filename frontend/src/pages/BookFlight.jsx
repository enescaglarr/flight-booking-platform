import React, { useEffect, useState } from "react";
import FlightSearch from "../components/FlightSearch";
import FTable from "../components/FTable";
import { useNavigate } from "react-router-dom";
import { fetchLocations } from "../api/airport";
import { getFlightsFromToOn } from "../api/flight";
import { format } from "date-fns";
import { toast, ToastContainer } from "react-toastify";
import bookFlightBackground from "../assets/book-flight-background.jpg";

function BookFlight() {
  const navigate = useNavigate();
  const [airports, setAirports] = useState([]);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const userRole = localStorage.getItem("userRole");
    if (userRole === "admin") {
      navigate("/admin");
    } else if (userRole !== "passenger") {
      navigate("/user-dashboard");
    }
    else {

      const getLocations = async () => {
        try {
          const locations = await fetchLocations();
          console.log("Fetched locations:", locations);
          setAirports(locations);
        } catch (error) {
          console.error("Failed to fetch locations:", error);
        }
      };

      getLocations();
    }
  }, []);

  const handleSearchClick = async (from, to, date) => {
    console.log("Searching for flights...");

    if (!date || !from || !to) {
      toast.error("Please select a date, from and to to proceed.", {
        autoClose: 5000,
      });
      return;
    }

    let formattedDate = format(date, "yyyy-MM-dd");
    let authToken = localStorage.getItem("authToken");

    console.log("Auth token:", authToken);
    console.log(`From: ${from}, To: ${to}, Date: ${formattedDate}`);

    try {
      const flightsFromToOn = await getFlightsFromToOn(
        authToken,
        from,
        to,
        formattedDate
      );
      console.log("Fetched flights:", flightsFromToOn);

      if (flightsFromToOn.length === 0) {
        toast.info(
          "Unfortunately, no available flights for your inputs. Please look for another one.",
          {
            autoClose: 5000,
          }
        );
        return;
      }

      // Transform fetched flights into rows format
      const transformedRows = flightsFromToOn.map((flight) => {
        const departure = new Date(flight.date_time);
        console.log("Departure time:", departure);
        const formattedDeparture = format(departure, "yyyy-MM-dd HH:mm:ss");
        console.log("Formatted departure time:", formattedDeparture);

        return {
          id: flight.flightNumber,
          From: flight.source,
          To: flight.destination,
          Departure: formattedDeparture,
          "Flight Duration": formatDuration(flight.duration),
          distance: flight.distance,
        };
      });

      // Update the state with the transformed flights
      console.log("Transformed rows:", transformedRows);
      setRows(transformedRows);
    } catch (error) {
      console.error("Failed to fetch flights:", error);
      toast.error(`Something went wrong: ${error.message}`);
    }
  };

  const formatDuration = (hours) => {
    const totalMinutes = Math.round(hours * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h}h ${m}m`;
  };

  const handleBookClick = (flight) => {
    console.log(`Booking flight: ${flight.id}`);
    navigate("/book/details", {
      state: { flightId: flight.id, distance: flight.distance },
    });
  };

  const columns = ["From", "To", "Departure", "Flight Duration"];

  return (
    <div
      className="relative min-h-screen bg-cover bg-center bg-no-repeat bg-fixed py-6"
      style={{ backgroundImage: `url(${bookFlightBackground})` }}
    >
      <div className="absolute inset-0 bg-sky-900/25 pointer-events-none" />
      <ToastContainer position="top-center" />
      <div className="container mx-auto p-8 relative bg-white/85 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/40">
        <button
          className="absolute right-8 top-8 btn btn-outline btn-primary bg-white"
          onClick={() => navigate("/user-dashboard")}
        >
          Go to Dashboard
        </button>
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Find the best flight deals!</h1>
        <FlightSearch airports={airports} onSearchClick={handleSearchClick} />
        <div className="my-4 p-4 bg-gray-100 border border-gray-300 rounded">
          <p className="text-lg font-semibold">
            Pricing is based on route distance and cabin class, plus any
            seat or baggage extras you choose at checkout.
          </p>
        </div>
        <div className="my-8"></div>
        {rows.length > 0 && (
          <FTable
            columns={columns}
            rows={rows}
            mode="book"
            onClickBook={handleBookClick}
          />
        )}
      </div>
    </div>
  );
}

export default BookFlight;
