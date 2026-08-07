import React, { useState } from "react";
import { baseFareFor, BAGGAGE_FEE_PER_BAG, MAX_EXTRA_BAGGAGE } from "../utils/pricing";

function ChoiceCard({ selected, disabled, onClick, title, subtitle, price }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`relative flex-1 text-left border-2 rounded-xl p-4 transition ${
        disabled
          ? "border-gray-100 bg-gray-50 cursor-not-allowed opacity-60"
          : selected
          ? "border-primary bg-primary/5 shadow-md"
          : "border-gray-200 bg-white hover:border-primary/40 hover:shadow-sm"
      }`}
    >
      {selected && !disabled && (
        <span className="absolute top-3 right-3 flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs">
          ✓
        </span>
      )}
      <p className="font-semibold text-gray-800">{title}</p>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
      <p className="text-lg font-bold mt-3 text-primary">{price}</p>
    </button>
  );
}

function SectionLabel({ children }) {
  return (
    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
      {children}
    </p>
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
    <div className="w-full lg:w-[440px] bg-white rounded-2xl shadow-xl p-6">
      <div className="mb-6">
        <SectionLabel>Cabin class</SectionLabel>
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

      <div className="mb-6">
        <SectionLabel>Seat selection</SectionLabel>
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
            subtitle="Choose on the cabin map"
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

      <div className="mb-6 bg-gray-50 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-700">Extra checked baggage</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn btn-sm btn-circle btn-outline bg-white"
              disabled={extraBaggage <= 0}
              onClick={() => setExtraBaggage(Math.max(0, extraBaggage - 1))}
            >
              −
            </button>
            <span className="w-4 text-center font-semibold">{extraBaggage}</span>
            <button
              type="button"
              className="btn btn-sm btn-circle btn-outline bg-white"
              disabled={extraBaggage >= MAX_EXTRA_BAGGAGE}
              onClick={() =>
                setExtraBaggage(Math.min(MAX_EXTRA_BAGGAGE, extraBaggage + 1))
              }
            >
              +
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {BAGGAGE_FEE_PER_BAG} TL per extra bag, up to {MAX_EXTRA_BAGGAGE} per
          passenger.
        </p>
      </div>

      <div className="bg-gray-50 rounded-xl p-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="checkbox checkbox-primary"
            checked={hasYoungChild}
            onChange={handleChildCheckboxChange}
          />
          <span className="text-gray-700">
            Traveling with a child under 2?
          </span>
        </label>
        {showChildDetails && (
          <input
            type="text"
            placeholder="Child's ID"
            className="input input-bordered w-full mt-3 bg-white"
            name="id"
            value={childDetails.id}
            onChange={handleChildDetailsChange}
          />
        )}
      </div>
    </div>
  );
}

export default SelectFlightDetails;
