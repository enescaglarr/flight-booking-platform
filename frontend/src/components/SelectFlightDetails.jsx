import React, { useState } from "react";
import { baseFareFor } from "../utils/pricing";

function ChoiceCard({ selected, disabled, onClick, title, subtitle, price }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex-1 text-left border-2 rounded-lg p-4 transition ${
        disabled
          ? "border-gray-100 bg-gray-50 cursor-not-allowed opacity-60"
          : selected
          ? "border-primary bg-primary/10"
          : "border-gray-200 bg-white hover:border-primary/50"
      }`}
    >
      <p className="font-semibold">{title}</p>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
      <p className="text-lg font-bold mt-2">{price}</p>
    </button>
  );
}

function SelectFlightDetails({
  flightClass,
  setFlightClass,
  hasYoungChild,
  setHasYoungChild,
  childDetails,
  setChildDetails,
  selectSeat,
  setSelectSeat,
  extraBaggage,
  setExtraBaggage,
  distance,
}) {
  const [showChildDetails, setShowChildDetails] = useState(false);

  const handleChildCheckboxChange = (e) => {
    setHasYoungChild(e.target.checked);
    setShowChildDetails(e.target.checked);
  };

  const handleChildDetailsChange = (e) => {
    setChildDetails({ ...childDetails, [e.target.name]: e.target.value });
  };

  const economyFare = baseFareFor(distance, false);
  const businessFare = baseFareFor(distance, true);

  return (
    <div className="border p-8 rounded-lg shadow-lg max-w-lg mx-auto">
      <div className="form-control mb-4">
        <p className="label-text font-medium mb-2">Cabin class</p>
        <div className="flex gap-3">
          <ChoiceCard
            selected={flightClass === "economy"}
            onClick={() => setFlightClass("economy")}
            title="Economy"
            subtitle="Standard seating"
            price={economyFare != null ? `${economyFare} TL` : "—"}
          />
          <ChoiceCard
            selected={flightClass === "business"}
            onClick={() => setFlightClass("business")}
            title="Business"
            subtitle="Extra legroom & priority"
            price={businessFare != null ? `${businessFare} TL` : "—"}
          />
        </div>
      </div>

      <div className="form-control mb-4">
        <label className="label cursor-pointer border p-2 rounded">
          <input
            type="checkbox"
            className="checkbox"
            checked={hasYoungChild}
            onChange={handleChildCheckboxChange}
          />
          <span className="label-text">
            Do you have a smaller than 2 years old child flying with you?
          </span>
        </label>
        {showChildDetails && (
          <div className="mt-2">
            <input
              type="text"
              placeholder="Child's ID"
              className="input input-bordered w-full"
              name="id"
              value={childDetails.id}
              onChange={handleChildDetailsChange}
            />
          </div>
        )}
      </div>

      <div className="form-control mb-4">
        <p className="label-text font-medium mb-2">Seat selection</p>
        <div className="flex gap-3">
          <ChoiceCard
            selected={!selectSeat}
            disabled={!flightClass}
            onClick={() => setSelectSeat(false)}
            title="Random seat"
            subtitle="We'll assign an available seat"
            price="Free"
          />
          <ChoiceCard
            selected={selectSeat}
            disabled={!flightClass}
            onClick={() => setSelectSeat(true)}
            title="Pick my seat"
            subtitle="Choose on the cabin map below"
            price="from 50 TL"
          />
        </div>
        {!flightClass && (
          <p className="text-sm text-gray-500 mt-2 px-1">
            Select a cabin class first.
          </p>
        )}
        {selectSeat && (
          <p className="text-sm text-gray-500 mt-2 px-1">
            Window/aisle seats and exit rows (extra legroom) cost a bit more
            than a random middle seat.
          </p>
        )}
      </div>

      <div className="form-control">
        <label className="label cursor-pointer border p-4 rounded">
          <span className="label-text">Extra checked baggage</span>
          <input
            type="number"
            min="0"
            className="input input-bordered w-24"
            value={extraBaggage}
            onChange={(e) =>
              setExtraBaggage(Math.max(0, parseInt(e.target.value) || 0))
            }
          />
        </label>
        <p className="text-sm text-gray-500 mt-1 px-1">150 TL per extra bag</p>
      </div>
    </div>
  );
}

export default SelectFlightDetails;
