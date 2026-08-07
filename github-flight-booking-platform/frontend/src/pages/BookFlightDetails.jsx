import React, { useState, useEffect } from "react";
import SelectFlightDetails from "../components/SelectFlightDetails";
import Plane from "../components/Plane";
import { useLocation, useNavigate } from "react-router-dom";
import { getUserBalance } from "../api/balance";
import { bookTicket } from "../api/flight"; // Import the bookTicket function
import { toast, ToastContainer } from "react-toastify";

function BookFlightDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const [flightClass, setFlightClass] = useState("");
  let [hasYoungChild, setHasYoungChild] = useState(false);
  let [childDetails, setChildDetails] = useState({
    id: "",
  });
  const [selectSeat, setSelectSeat] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [balance, setBalance] = useState(0);

  const flightId = location.state?.flightId;

  useEffect(() => {
    const authToken = localStorage.getItem("authToken");
    console.log("authToken: bookFlightDetails ", authToken);

    const userRole = localStorage.getItem("userRole");
    if (userRole === "admin") {
      navigate("/admin");
    } else if (userRole !== "passenger") {
      navigate("/user-dashboard");
    }
    else {
      const fetchBalance = async () => {
        try {
          const result = await getUserBalance(authToken);
          setBalance(result.balance);
        } catch (error) {
          console.error("Failed to fetch balance:", error);
        }
      };

      fetchBalance();
    }
  }, []);

  const handleSeatSelect = (seat) => {
    setSelectedSeat(seat);
  };

  const handleSubmit = async () => {
    console.log({
      FlightClass: flightClass,
      HasYoungChild: hasYoungChild,
      ChildDetails: childDetails,
      SelectSeat: selectSeat,
      SelectedSeat: selectedSeat,
    });

    if (!flightClass) {
      toast.error("Please select a flight class to proceed.", {
        autoClose: 5000,
      });
      return;
    }

    if (selectSeat && !selectedSeat) {
      toast.error("Please select a seat to proceed.", { autoClose: 5000 });
      return;
    }

    if (hasYoungChild && !childDetails.id) {
      toast.error("Please enter the child's ID to proceed.", {
        autoClose: 5000,
      });
      return;
    }

    let totalPrice =
      (flightClass === "economy" ? 1000 : 2000) + (selectSeat ? 100 : 0);
    console.log("Total price:", totalPrice);

    if (balance < totalPrice) {
      console.log("You do not have enough balance to book this ticket.");
      console.log(
        "Price of Flight: " + totalPrice + ", Avaliable Budget: " + balance
      );
      toast.error(
        "You do not have enough balance to book this ticket. Please update your balance beforehand on your dashboard.",
        { autoClose: 5000 }
      );
      setTimeout(() => {
        navigate("/user-dashboard");
      }, 5000);
      return;
    }

    const authToken = localStorage.getItem("authToken");

    if (!hasYoungChild) {
      hasYoungChild = null;
      childDetails.id = null;
    }

    try {
      const response = await bookTicket(
        authToken,
        flightId,
        totalPrice,
        selectedSeat,
        hasYoungChild,
        childDetails.id,
        flightClass === "business"
      );
      console.log("Ticket booked successfully:", response);
      toast.success("Ticket booked successfully!", { autoClose: 3000 });
      setTimeout(() => {
        navigate("/user-dashboard");
      }, 3000);
    } catch (error) {
      console.error("Error booking ticket:", error);
      toast.error(
        `Failed to book ticket. Please try again. ${error.response.data.message}`,
        {
          autoClose: 5000,
        }
      );
    }
  };

  return (
    <div className="container mx-auto p-4">
      <ToastContainer />
      <div className="flex justify-between w-full mb-4">
        <h2 className="text-2xl font-bold mt-4">Flight Details</h2>
        <button className="btn mt-4" onClick={() => navigate("/book")}>
          Go Back to Book Flight
        </button>
      </div>
      <SelectFlightDetails
        flightClass={flightClass}
        setFlightClass={setFlightClass}
        hasYoungChild={hasYoungChild}
        setHasYoungChild={setHasYoungChild}
        childDetails={childDetails}
        setChildDetails={setChildDetails}
        selectSeat={selectSeat}
        setSelectSeat={setSelectSeat}
      />
      {selectSeat && (
        <>
          <div className="flex justify-center w-full mb-4">
            <h2 className="text-2xl font-bold mt-4">Plane Layout</h2>
          </div>
          <Plane
            size={10}
            version={flightClass}
            onSeatSelect={handleSeatSelect}
            selectedFlightId={flightId}
          />
        </>
      )}
      <div className="flex justify-center mt-4">
        <button className="btn" onClick={handleSubmit}>
          Submit
        </button>
      </div>
    </div>
  );
}

export default BookFlightDetails;
