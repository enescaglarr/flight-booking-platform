import React, { useState } from "react";
import DatePicker from "react-datepicker";
import Select from "react-select";
import "react-datepicker/dist/react-datepicker.css";

function FlightSearch({ airports, onSearchClick }) {
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [departDate, setDepartDate] = useState(new Date());

  const airportOptions = airports.map((airport) => ({
    value: airport.airport_code,
    label: `${airport.airport_code} - ${airport.airport_name}, ${airport.city_name}, ${airport.country_name}`,
  }));

  return (
    <div className="container mx-auto p-4 border-2 border-gray-300 rounded-lg">
      <div className="flex gap-4 items-center justify-center">
        <Select
          value={from}
          onChange={(selectedOption) => setFrom(selectedOption)}
          options={airportOptions}
          placeholder="From"
          className="dropdown"
          styles={{ container: (base) => ({ ...base, width: "250px" }) }}
        />

        <Select
          value={to}
          onChange={(selectedOption) => setTo(selectedOption)}
          options={airportOptions}
          placeholder="To"
          className="dropdown"
          styles={{ container: (base) => ({ ...base, width: "250px" }) }}
        />

        <DatePicker
          selected={departDate}
          onChange={(date) => setDepartDate(date)}
          className="btn"
          dateFormat="dd/MM/yyyy"
          minDate={new Date()}
        />

        <button
          className="btn btn-primary"
          onClick={() =>
            onSearchClick(
              from ? from.value : null,
              to ? to.value : null,
              departDate
            )
          }
        >
          Search
        </button>
      </div>
    </div>
  );
}

export default FlightSearch;
