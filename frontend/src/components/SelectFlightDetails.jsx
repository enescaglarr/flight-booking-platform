import React, { useState } from "react";
import { baseFareFor, BAGGAGE_FEE_PER_BAG, MAX_EXTRA_BAGGAGE } from "../utils/pricing";

function ChoiceCard({ selected, disabled, onClick, title, subtitle, price }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`relative flex-1 text-left border-2 rounded-xl p-3 transition ${
        disabled
          ? "border-gray-100 bg-gray-50 cursor-not-allowed opacity-60"
          : selected
          ? "border-primary bg-primary/5 shadow-md"
          : "border-gray-200 bg-white hover:border-primary/40 hover:shadow-sm"
      }`}
    >
      {selected && !disabled && (
        <span className="absolute top-2 right-2 flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-xs">
          ✓
        </span>
      )}
      <p className="font-semibold text-gray-800 text-sm">{title}</p>
      <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
      <p className="text-base font-bold mt-1.5 text-primary">{price}</p>
    </button>
  );
}

function SectionLabel({ children }) {
  return (
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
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
  onPickSeat,
  extraBaggage,
  setExtraBaggage,
  distance,
  selectedSeat,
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
    <div className="w-full lg:w-[440px] bg-white rounded-2xl shadow-xl p-5">
      <div className="mb-4">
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

      <div className="mb-4">
        <SectionLabel>Seat selection</SectionLabel>
        <div className="flex gap-3">
          <ChoiceCard
            selected={!selectSeat}
            disabled={!flightClass}
            onClick={() => setSelectSeat(false)}
            title="Random seat"
            subtitle="We'll assign a seat"
            price="Free"
          />
          <ChoiceCard
            selected={selectSeat}
            disabled={!flightClass}
            onClick={onPickSeat}
            title="Pick my seat"
            subtitle="Choose on the map"
            price="from 50 TL"
          />
        </div>
        {!flightClass && (
          <p className="text-xs text-gray-500 mt-1.5 px-1">
            Select a cabin class first.
          </p>
        )}
        {selectSeat && selectedSeat && (
          <p className="text-xs text-gray-600 mt-1.5 px-1">
            Seat <span className="font-semibold">{selectedSeat}</span> selected.{" "}
            <button
              type="button"
              className="text-primary underline"
              onClick={onPickSeat}
            >
              Change
            </button>
          </p>
        )}
        {selectSeat && !selectedSeat && (
          <p className="text-xs text-gray-500 mt-1.5 px-1">
            Window/aisle seats and exit rows cost a bit more than a middle seat.
          </p>
        )}
      </div>

      <div className="mb-4 bg-gray-50 rounded-xl p-3">
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-700 text-sm">Extra checked baggage</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-xs btn-circle btn-outline bg-white"
              disabled={extraBaggage <= 0}
              onClick={() => setExtraBaggage(Math.max(0, extraBaggage - 1))}
            >
              −
            </button>
            <span className="w-4 text-center font-semibold text-sm">{extraBaggage}</span>
            <button
              type="button"
              className="btn btn-xs btn-circle btn-outline bg-white"
              disabled={extraBaggage >= MAX_EXTRA_BAGGAGE}
              onClick={() =>
                setExtraBaggage(Math.min(MAX_EXTRA_BAGGAGE, extraBaggage + 1))
              }
            >
              +
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {BAGGAGE_FEE_PER_BAG} TL per extra bag, up to {MAX_EXTRA_BAGGAGE} per
          passenger.
        </p>
      </div>

      <div className="bg-gray-50 rounded-xl p-3">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="checkbox checkbox-primary checkbox-sm"
            checked={hasYoungChild}
            onChange={handleChildCheckboxChange}
          />
          <span className="text-gray-700 text-sm">
            Traveling with a child under 2?
          </span>
        </label>
        {showChildDetails && (
          <input
            type="text"
            placeholder="Child's ID"
            className="input input-bordered input-sm w-full mt-2 bg-white"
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
