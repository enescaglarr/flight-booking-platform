import React from "react";

function FlightInfoCard({ date, time, route, onCancel, onSeeDetails, userRole }) {
  return (
    <div className="card w-full sm:w-72 bg-base-100 shadow-xl relative">
      <div className="card-body">
        <h2 className="card-title">{date}</h2>
        <p>{time}</p>
        <p>{route}</p>
        {userRole === "passenger" && (
          <button
            className="btn btn-error text-white btn-xs absolute top-2 right-2"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
      <div className="card-actions justify-center pb-4">
        <button
          className="btn btn-xs btn-primary text-white border-none"
          onClick={onSeeDetails}
        >
          See Details
        </button>
      </div>
    </div>
  );
}

export default FlightInfoCard;