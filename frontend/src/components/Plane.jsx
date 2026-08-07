import React, { useState, useEffect } from "react";
import { planeView } from "../api/fetch";

/* Information about modes

    How to use it?

    economy
    business
    view
 */

function convertToHashtable(data) {
  const hashtable = {};
  data.forEach((item) => {
    const seatNumber = item[0];
    hashtable[seatNumber] = {
      passengerName: item[1],
      parentName: item[2],
      parentAge: item[3],
      passengerAge: item[5],
    };
  });
  return hashtable;
}

const SeatLabels = ({ labelsL, labelsR }) => (
  <>
    <div className="w-6"></div>
    <div className="flex flex-1 flex-row justify-between">
      <div className="flex justify-between">
        {labelsL.map((label) => (
          <p className="w-6 ml-3 text-center" key={label}>
            {label}
          </p>
        ))}
      </div>
      <div className="flex justify-between mr-7">
        {labelsR.map((label) => (
          <p className="w-6 mr-3 text-center" key={label}>
            {label}
          </p>
        ))}
      </div>
    </div>
  </>
);

const Seats = ({
  seatsLeft,
  seatsRight,
  rowNumber,
  mode,
  type,
  data,
  selectedSeats,
  onClick,
}) => {
  const seatMap = { 1: "A", 2: "B", 3: "C", 4: "D", 5: "E", 6: "F" };

  function getSeatClass(row, seat) {
    const seatKey = `${row}${seatMap[seat]}`;
    const isDataPresent = seatKey in data; // Check if the seat is taken
    const isSelected = selectedSeats[seat - 1]; // Check if the seat is selected
    let classes = "size-7 rounded-md ";

    // Determine base color based on row number

    if (type === 0 && row <= 5) {
      classes += isDataPresent
        ? " bg-red-500"
        : isSelected
        ? " bg-secondary"
        : " cursor-pointer group-hover:bg-secondary";
    } else if (type === 1 && row > 5) {
      classes += isDataPresent
        ? " bg-red-500"
        : isSelected
        ? " bg-secondary"
        : " cursor-pointer group-hover:bg-secondary";
    } else if (type === 2) {
      classes += isDataPresent ? "" : " bg-slate-950";
    }

    classes += ` bg-${row <= 5 ? "primary" : "gray-500"}`;

    return classes;
  }

  return (
    <div className="flex items-center my-1">
      <p className="w-6 text-right pr-4 pl-1">{rowNumber}</p>{" "}
      <div className="flex flex-row w-full justify-between">
        <div className="flex justify-between">
          {seatsLeft.map((seat, index) => (
            <div key={seat} className="w-6 text-center ml-3 relative group">
              <div
                onClick={() => onClick(rowNumber, seat)}
                className={getSeatClass(rowNumber, seat)}
              ></div>
              {mode === 0 && (
                <div
                  className={`hidden absolute -top-20 left-full z-50 w-64 bg-white p-4 border border-gray-300 rounded-md ${
                    `${rowNumber}${seatMap[seat]}` in data
                      ? "group-hover:block"
                      : ""
                  }`}
                >
                  {data[`${rowNumber}${seatMap[seat]}`] && (
                    <div className="flex flex-col items-start">
                      <p>
                        Seat: {seatMap[seat]}
                        {rowNumber}
                      </p>
                      <div className="divider"></div>
                      <p>
                        Name:{" "}
                        {data[`${rowNumber}${seatMap[seat]}`].parentName ||
                          data[`${rowNumber}${seatMap[seat]}`].passengerName}
                      </p>
                      <p>
                        Age:{" "}
                        {data[`${rowNumber}${seatMap[seat]}`].parentAge ||
                          data[`${rowNumber}${seatMap[seat]}`].passengerAge}
                      </p>
                      {data[`${rowNumber}${seatMap[seat]}`].parentName && (
                        <>
                          <div className="divider"></div>
                          <p>
                            Child:{" "}
                            {data[`${rowNumber}${seatMap[seat]}`].passengerName}
                          </p>
                          <p>
                            Child Age:{" "}
                            {data[`${rowNumber}${seatMap[seat]}`].passengerAge}
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
              {mode === 1 && (
                <div
                  className={`hidden absolute -top-20 left-full z-50 w-40 bg-white p-4 border border-gray-300 rounded-md 
                  ${
                    type === 0 &&
                    rowNumber <= 5 &&
                    !(`${rowNumber}${seatMap[seat]}` in data)
                      ? "group-hover:block"
                      : ""
                  }
                  ${
                    type === 1 &&
                    rowNumber > 5 &&
                    !(`${rowNumber}${seatMap[seat]}` in data)
                      ? "group-hover:block"
                      : ""
                  }`}
                >
                  <div className="flex flex-col justify-center items-center">
                    <p>
                      Seat: {seatMap[seat]}
                      {rowNumber}
                    </p>
                    <p>Price: 100TL</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        {/* Same code for the right seats */}
        <div className="flex justify-between mr-7">
          {seatsRight.map((seat, index) => (
            <div key={seat} className="w-6 text-center mr-3 relative group">
              <div
                className={getSeatClass(rowNumber, seat)}
                onClick={() => onClick(rowNumber, seat)}
              ></div>
              {mode === 0 && (
                <div
                  className={`hidden absolute -top-20 left-full z-50 w-72 bg-white p-4 border border-gray-300 rounded-md ${
                    `${rowNumber}${seatMap[seat]}` in data
                      ? "group-hover:block"
                      : ""
                  }`}
                >
                  {data[`${rowNumber}${seatMap[seat]}`] && (
                    <div className="flex flex-col items-start">
                      <p>
                        Seat: {seatMap[seat]}
                        {rowNumber}
                      </p>
                      <div className="divider"></div>
                      <p>
                        Name:{" "}
                        {data[`${rowNumber}${seatMap[seat]}`].parentName ||
                          data[`${rowNumber}${seatMap[seat]}`].passengerName}
                      </p>
                      <p>
                        Age:{" "}
                        {data[`${rowNumber}${seatMap[seat]}`].parentAge ||
                          data[`${rowNumber}${seatMap[seat]}`].passengerAge}
                      </p>
                      {data[`${rowNumber}${seatMap[seat]}`].parentName && (
                        <>
                          <div className="divider"></div>
                          <p>
                            Child Name:{" "}
                            {data[`${rowNumber}${seatMap[seat]}`].passengerName}
                          </p>
                          <p>
                            Child Age:{" "}
                            {data[`${rowNumber}${seatMap[seat]}`].passengerAge}
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
              {mode === 1 && (
                <div
                  className={`hidden absolute -top-20 left-full z-50 w-40 bg-white p-4 border border-gray-300 rounded-md 
                  ${
                    type === 0 &&
                    rowNumber <= 5 &&
                    !(`${rowNumber}${seatMap[seat]}` in data)
                      ? "group-hover:block"
                      : ""
                  }
                  ${
                    type === 1 &&
                    rowNumber > 5 &&
                    !(`${rowNumber}${seatMap[seat]}` in data)
                      ? "group-hover:block"
                      : ""
                  }
                  `}
                >
                  <div className="flex flex-col justify-center items-center">
                    <p>
                      Seat: {seatMap[seat]}
                      {rowNumber}
                    </p>
                    <p>Price: 100TL</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

function Plane({version, onSeatSelect, selectedFlightId }) {
  const labelsLeft = ["A", "B", "C"];
  const labelsRight = ["D", "E", "F"];
  const seatsLeft = [1, 2, 3];
  const seatsRight = [4, 5, 6];
  const [seatTable, setSeatTable] = useState({});
  const [rows, setRows] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  let mode = 0;
  let type = 2;

  if (version === "economy") {
    mode = 1;
    type = 1;
  } else if (version === "business") {
    mode = 1;
    type = 0;
  } else if (version === "view") {
    mode = 0;
    type = 2;
  }

  useEffect(() => {
    async function fetchData() {
      try {
        const fetchedPassengers = await planeView(selectedFlightId);
        setSeatTable(convertToHashtable(fetchedPassengers.passengers));
        const rowCount = parseInt(fetchedPassengers.rowCount, 10);
        setRows(Array.from({ length: rowCount }, (_, i) => i + 1));
        setSelectedSeats(new Array(rowCount).fill(null).map(() => new Array(seatsLeft.length + seatsRight.length).fill(false)));
      } catch (error) {
        console.error("Error fetching passengers:", error);
      }
    }
    fetchData();
  }, [selectedFlightId,seatsLeft.length,seatsRight.length]); //bunu zekeriyaya sor

  function handleClick(rowNumber, seat) {
    if(version !== "view"){

    const newSeats = Array.from({ length: rows.length }, () =>
      Array(seatsLeft.length + seatsRight.length).fill(false)
    );

    onSeatSelect(`${rowNumber}${String.fromCharCode(64 + seat)}`);

    const rowIndex = rowNumber - 1;
    const seatIndex = seat - 1;

    newSeats[rowIndex][seatIndex] = true;

    setSelectedSeats(newSeats);
  }

  }

  return (
    <>
      <div className="flex flex-row justify-center items-center">
        <div className="flex flex-col justify-center items-center">
          <img src={require("../assets/airplaneFront.png")} alt="plane" />
          <div className="w-1/12 min-w-96 h-fit-content bg-slate-200 border-2 border-secondary flex flex-col rounded-md">
            <div className="flex  items-center w-full h-14">
              <SeatLabels labelsL={labelsLeft} labelsR={labelsRight} />
            </div>
            <div className="flex flex-col">
              {rows.map((row) => (
                <Seats
                  key={row}
                  rowNumber={row}
                  seatsLeft={seatsLeft}
                  seatsRight={seatsRight}
                  mode={mode}
                  type={type}
                  data={seatTable}
                  selectedSeats={selectedSeats[row - 1]}
                  onClick={handleClick}
                />
              ))}
            </div>
          </div>
          <img src={require("../assets/airplaneBack.png")} alt="plane" />
        </div>
        <div className="flex flex-col size-52 bg-slate-200 rounded-md shadow-md ml-5 justify-center">
          <p className="ml-2">Seat Types</p>
          <div className="flex m-2">
            <div className="size-7 bg-primary rounded-md"></div>
            <p className="ml-2">Business</p>
          </div>
          <div className="flex m-2">
            <div className="size-7 bg-gray-500 rounded-md"></div>
            <p className="ml-2">Economy</p>
          </div>
          {mode === 0 && (
            <div className="flex m-2">
              <div className="size-7 bg-slate-950 rounded-md"></div>
              <p className="ml-2">Empty</p>
            </div>
          )}
          {mode === 1 && (
            <div className="flex m-2">
              <div className="size-7 bg-secondary rounded-md"></div>
              <p className="ml-2">Selected</p>
            </div>
          )}
          {mode === 1 && (
            <div className="flex m-2">
              <div className="size-7 bg-red-500 rounded-md"></div>
              <p className="ml-2">Taken</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Plane;
