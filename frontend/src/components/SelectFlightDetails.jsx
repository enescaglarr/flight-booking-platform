import React, { useState } from "react";

function SelectFlightDetails({
  flightClass,
  setFlightClass,
  hasYoungChild,
  setHasYoungChild,
  childDetails,
  setChildDetails,
  selectSeat,
  setSelectSeat,
}) {
  const [showChildDetails, setShowChildDetails] = useState(false);

  const handleFlightClassChange = (e) => {
    setFlightClass(e.target.value);
  };

  const handleChildCheckboxChange = (e) => {
    setHasYoungChild(e.target.checked);
    setShowChildDetails(e.target.checked);
  };

  const handleChildDetailsChange = (e) => {
    setChildDetails({ ...childDetails, [e.target.name]: e.target.value });
  };

  const handleSeatSelectionChange = (e) => {
    if (!flightClass) {
      alert("Please select your flight class before choosing seat selection.");
    } else {
      setSelectSeat(e.target.checked);
    }
  };

  return (
    <div className="border p-8 rounded-lg shadow-lg max-w-lg mx-auto">
      <div className="form-control mb-4">
        <label className="label cursor-pointer border p-4 rounded">
          <span className="label-text block mb-2"></span>
          <select
            className="select select-bordered w-full"
            value={flightClass}
            onChange={handleFlightClassChange}
            required
          >
            <option disabled value="">
              Select your class
            </option>
            <option value="business">Business</option>
            <option value="economy">Economy</option>
          </select>
        </label>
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

      <div className="form-control">
        <label className="label cursor-pointer border p-2 rounded">
          <input
            type="checkbox"
            className="checkbox"
            checked={selectSeat}
            onChange={handleSeatSelectionChange}
            disabled={!flightClass}
          />
          <span className="label-text">
            Do you want to select your own seat for an extra 100 TL?
          </span>
        </label>
      </div>
    </div>
  );
}

export default SelectFlightDetails;
