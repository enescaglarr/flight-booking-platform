import React, { useState, useEffect } from "react";
import SelectFlightDetails from "../components/SelectFlightDetails";
import Plane from "../components/Plane";
import { useLocation, useNavigate } from "react-router-dom";
import { getUserBalance } from "../api/balance";
import { bookTicket } from "../api/flight"; // Import the bookTicket function
import { toast, ToastContainer } from "react-toastify";
import flightDetailsBackground from "../assets/flight-details-background.jpg";
import { priceBreakdown } from "../utils/pricing";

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
  const [extraBaggage, setExtraBaggage] = useState(0);
  const [balance, setBalance] = useState(0);

  const flightId = location.state?.flightId;
  const distance = location.state?.distance;

  const priceInfo = flightClass
    ? priceBreakdown({
        distance,
        isBusiness: flightClass === "business",
        selectedSeat: selectSeat ? selectedSeat : null,
        extraBaggage,
      })
    : null;
  const estimatedPrice = priceInfo?.total ?? null;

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

    console.log("Estimated total price:", estimatedPrice);

    if (estimatedPrice != null && balance < estimatedPrice) {
      console.log("You do not have enough balance to book this ticket.");
      console.log(
        "Estimated Price: " + estimatedPrice + ", Avaliable Budget: " + balance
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
        selectedSeat,
        hasYoungChild,
        childDetails.id,
        flightClass === "business",
        extraBaggage
      );
      console.log("Ticket booked successfully:", response);
      toast.success(
        `Ticket booked successfully! Total charged: ${response.totalPrice} TL`,
        { autoClose: 5000 }
      );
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
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed py-6"
      style={{ backgroundImage: `url(${flightDetailsBackground})` }}
    >
      <ToastContainer position="top-center" />
      <div className="container mx-auto p-8 bg-white/85 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/40">
      <div className="flex justify-between items-center w-full mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Flight Details</h2>
          <span className="badge badge-primary badge-outline bg-white px-3 py-3 text-sm font-semibold">
            Balance: {balance} TL
          </span>
        </div>
        <button
          className="btn btn-outline btn-primary bg-white"
          onClick={() => navigate("/book")}
        >
          Go Back to Book Flight
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
        <SelectFlightDetails
          flightClass={flightClass}
          setFlightClass={setFlightClass}
          hasYoungChild={hasYoungChild}
          setHasYoungChild={setHasYoungChild}
          childDetails={childDetails}
          setChildDetails={setChildDetails}
          selectSeat={selectSeat}
          setSelectSeat={setSelectSeat}
          extraBaggage={extraBaggage}
          setExtraBaggage={setExtraBaggage}
          distance={distance}
        />

        {selectSeat && (
          <div className="bg-white rounded-2xl shadow-xl p-6 mx-auto lg:mx-0">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 text-center">
              Plane Layout
            </p>
            <Plane
              size={10}
              version={flightClass}
              onSeatSelect={handleSeatSelect}
              selectedFlightId={flightId}
            />
          </div>
        )}
      </div>

      {priceInfo && (
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl p-6 mt-6">
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Price Summary
          </p>
          <div className="flex justify-between text-sm text-gray-600 py-1">
            <span>{flightClass === "business" ? "Business" : "Economy"} fare</span>
            <span>{priceInfo.baseFare} TL</span>
          </div>
          {priceInfo.seatFee > 0 && (
            <div className="flex justify-between text-sm text-gray-600 py-1">
              <span>Seat selection</span>
              <span>{priceInfo.seatFee} TL</span>
            </div>
          )}
          {priceInfo.baggageFee > 0 && (
            <div className="flex justify-between text-sm text-gray-600 py-1">
              <span>Extra baggage</span>
              <span>{priceInfo.baggageFee} TL</span>
            </div>
          )}
          <hr className="my-3" />
          <div className="flex justify-between text-lg font-bold text-gray-800 mb-4">
            <span>Total</span>
            <span>{priceInfo.total} TL</span>
          </div>
          <button
            className="btn btn-primary text-white border-none w-full"
            onClick={handleSubmit}
          >
            Submit
          </button>
        </div>
      )}
      {!priceInfo && (
        <div className="flex justify-center mt-6">
          <button
            className="btn btn-primary text-white border-none"
            onClick={handleSubmit}
          >
            Submit
          </button>
        </div>
      )}
      </div>
    </div>
  );
}

export default BookFlightDetails;
