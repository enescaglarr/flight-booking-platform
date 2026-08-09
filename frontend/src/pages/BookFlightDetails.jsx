import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import SelectFlightDetails from "../components/SelectFlightDetails";
import Plane from "../components/Plane";
import { useLocation, useNavigate } from "react-router-dom";
import { getUserBalance } from "../api/balance";
import { bookTicket } from "../api/flight"; // Import the bookTicket function
import { toast, ToastContainer } from "react-toastify";
import flightDetailsBackground from "../assets/flight-details-background.jpg";
import { priceBreakdown, seatFeeFor } from "../utils/pricing";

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
  const [showSeatModal, setShowSeatModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
  const canSubmit = !!flightClass && !(selectSeat && !selectedSeat);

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

  const handleOpenSeatMap = () => {
    setSelectSeat(true);
    setShowSeatModal(true);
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

    setIsSubmitting(true);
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
      navigate("/user-dashboard", {
        state: {
          bookingSuccessMessage: `Ticket booked successfully! Total charged: ${response.totalPrice} TL`,
        },
      });
    } catch (error) {
      console.error("Error booking ticket:", error);
      toast.error(
        `Failed to book ticket. Please try again. ${error.response.data.message}`,
        {
          autoClose: 5000,
        }
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed py-4"
      style={{ backgroundImage: `url(${flightDetailsBackground})` }}
    >
      <ToastContainer position="top-center" />
      <div className="max-w-6xl mx-auto p-6 bg-white/85 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/40">
      <div className="flex justify-between items-center w-full mb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-gray-800">Flight Details</h2>
          <span className="badge badge-primary badge-outline bg-white px-3 py-3 text-sm font-semibold">
            Balance: {balance} TL
          </span>
        </div>
        <button
          className="btn btn-sm btn-outline btn-primary bg-white"
          onClick={() => navigate("/book")}
        >
          Go Back to Book Flight
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-center justify-center">
        <SelectFlightDetails
          flightClass={flightClass}
          setFlightClass={setFlightClass}
          hasYoungChild={hasYoungChild}
          setHasYoungChild={setHasYoungChild}
          childDetails={childDetails}
          setChildDetails={setChildDetails}
          selectSeat={selectSeat}
          setSelectSeat={setSelectSeat}
          onPickSeat={handleOpenSeatMap}
          extraBaggage={extraBaggage}
          setExtraBaggage={setExtraBaggage}
          distance={distance}
          selectedSeat={selectedSeat}
        />

        {priceInfo && (
          <div className="w-full lg:w-[300px] bg-white rounded-2xl shadow-xl p-5">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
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
            {selectSeat && !selectedSeat && (
              <p className="text-xs text-red-500 mb-2 text-center">
                Pick a seat before submitting.
              </p>
            )}
            <button
              className="btn btn-primary text-white border-none w-full"
              disabled={!canSubmit || isSubmitting}
              onClick={handleSubmit}
            >
              {isSubmitting ? "Processing your reservation..." : "Submit"}
            </button>
          </div>
        )}
      </div>

      {!priceInfo && (
        <div className="flex justify-center mt-4">
          <button
            className="btn btn-primary text-white border-none"
            disabled={!canSubmit || isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? "Processing your reservation..." : "Submit"}
          </button>
        </div>
      )}
      </div>

      {showSeatModal &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowSeatModal(false)}
          >
            <div
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[92vh] p-6 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4"
                onClick={() => setShowSeatModal(false)}
                aria-label="Close"
              >
                ✕
              </button>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4 text-center">
                Select Your Seat
              </p>
              <div className="flex-1 flex items-center justify-center overflow-auto">
                <Plane
                  orientation="horizontal"
                  version={flightClass}
                  onSeatSelect={handleSeatSelect}
                  selectedFlightId={flightId}
                />
              </div>
              <div className="flex flex-col items-center gap-2 mt-4">
                {selectedSeat ? (
                  <p className="text-sm text-gray-700">
                    Seat <span className="font-semibold">{selectedSeat}</span>{" "}
                    &middot; extra fee:{" "}
                    <span className="font-semibold text-primary">
                      {seatFeeFor(selectedSeat)} TL
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-gray-500">
                    Hover a seat to see its price, then click to select it.
                  </p>
                )}
                <button
                  className="btn btn-primary text-white border-none"
                  disabled={!selectedSeat}
                  onClick={() => setShowSeatModal(false)}
                >
                  Submit Selection
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default BookFlightDetails;
