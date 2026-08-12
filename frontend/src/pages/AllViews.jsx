import { getExtendedView, getTabularView } from "../api/fetch";
import { useEffect, useState } from "react";
import TableView from "../components/TableView";
import Plane from "../components/Plane";
import { useNavigate, useLocation } from "react-router-dom";
import dashboardBackground from "../assets/dashboard-background.jpg";

function AllViews() {
  const [tabular, setTabular] = useState([]);
  const [extendedPilot, setExtendedPilot] = useState([]);
  const [extendedCrew, setExtendedCrew] = useState([]);
  const [extendedPassenger, setExtendedPassenger] = useState([]);
  const [extendedType, setExtendedType] = useState("all");
  const [view, setView] = useState("tabular");
  const userRole = localStorage.getItem("userRole");
  const location = useLocation();


  const planeID = location.state?.flightNumber
  console.log(planeID);



  const navigate = useNavigate();
  console.log(planeID);

  const tabularRows = ["ID", "Name", "Type", "Age"];
  const extendedRowPilot = [
    "ID",
    "Name",
    "Age",
    "Gender",
    "Nationality",
    "Vehicle Rest",
    "Max Range",
  ];
  const extendedRowCrew = [
    "ID",
    "Name",
    "Age",
    "Gender",
    "Nationality",
    "Vehicle Rest",
    "Type",
  ];
  const extendedRowPassenger = [
    "ID",
    "SeatNumber",
    "Name",
    "Age",
    "Gender",
    "Nationality",
  ];
  // Backend still returns Parent1/Parent2 in each row; trim them here since
  // we no longer display or collect that data.
  const trimPassengerRows = (rows) => rows.map((row) => row.slice(0, 6));

  const goToDashboard = () => {
    if (userRole === "admin") {
      navigate("/admin");
    } else {
      navigate("/user-dashboard", { state: { role: userRole } });
    }
  };

  useEffect(() => {

    if (!planeID) {
      goToDashboard();
    }
    else {
      async function fetchAllViews() {
        try {
          const tabularData = await getTabularView(planeID);

          const pilotsArray = tabularData.pilots;
          const crewArray = tabularData.crew;
          const passengerArray = tabularData.passengers;

          // Merging arrays using the spread operator
          const mergedTabular = [...pilotsArray, ...crewArray, ...passengerArray];

          setTabular(mergedTabular);
          console.log(mergedTabular);
        } catch (error) {
          console.error("Error fetching tabular data:", error);
        }

        try {
          const extendedData = await getExtendedView(planeID);

          setExtendedPilot(extendedData.pilots);
          setExtendedCrew(extendedData.crew);
          setExtendedPassenger(extendedData.passengers);
        } catch (error) {
          console.error("Error fetching tabular data:", error);
        }
      }

      fetchAllViews();
    }

  }, [planeID]);

  function viewHandler(type) {
    setView(type);
  }

  function extendedHandler(type) {
    setExtendedType(type);
  }

  function downloadJSON(jsonData, filename = 'array.json') {
    let blob = new Blob([jsonData], { type: 'application/json' });
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function exportDownload() {
    if (extendedType === "crew") {
      downloadJSON(JSON.stringify(extendedCrew));
    } else if (extendedType === "pilot") {
      downloadJSON(JSON.stringify(extendedPilot));
    } else if (extendedType === "passenger") {
      downloadJSON(JSON.stringify(extendedPassenger));
    } else {
      downloadJSON(
        JSON.stringify({
          passengers: extendedPassenger,
          crew: extendedCrew,
          pilots: extendedPilot,
        })
      );
    }
  }

  const tabButtonClass = (isActive) =>
    `btn ${
      isActive
        ? "btn-primary text-white border-none"
        : "btn-outline btn-primary bg-white"
    }`;

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed py-4"
      style={{ backgroundImage: `url(${dashboardBackground})` }}
    >
      <div className="max-w-6xl mx-auto p-6 bg-white/85 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/40">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Flight Manifest</h2>
          <button
            className="btn btn-sm btn-error text-white border-none"
            onClick={goToDashboard}
          >
            Back to Dashboard
          </button>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
          <div className="flex gap-2">
            <button
              onClick={() => viewHandler("tabular")}
              className={tabButtonClass(view === "tabular")}
            >
              Tabular View
            </button>
            <button
              onClick={() => viewHandler("extended")}
              className={tabButtonClass(view === "extended")}
            >
              Extended View
            </button>
            <button
              onClick={() => viewHandler("plane")}
              className={tabButtonClass(view === "plane")}
            >
              Plane View
            </button>
          </div>

          {view === "extended" && (
            <div className="flex gap-2 items-center">
              <button
                className={tabButtonClass(extendedType === "all")}
                onClick={() => extendedHandler("all")}
              >
                All
              </button>
              <button
                className={tabButtonClass(extendedType === "passenger")}
                onClick={() => extendedHandler("passenger")}
              >
                Passengers
              </button>
              <button
                className={tabButtonClass(extendedType === "crew")}
                onClick={() => extendedHandler("crew")}
              >
                Cabin Crew
              </button>
              <button
                className={tabButtonClass(extendedType === "pilot")}
                onClick={() => extendedHandler("pilot")}
              >
                Pilots
              </button>
              <button
                className="btn btn-secondary text-white border-none"
                onClick={() => exportDownload()}
              >
                Export
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-5">
          {view === "tabular" && <TableView row={tabularRows} col={tabular} />}
          {view === "extended" && extendedType === "all" && (
            <div className="flex flex-col gap-6">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Passengers
                </p>
                <TableView row={extendedRowPassenger} col={trimPassengerRows(extendedPassenger)} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Cabin Crew
                </p>
                <TableView row={extendedRowCrew} col={extendedCrew} />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Pilots
                </p>
                <TableView row={extendedRowPilot} col={extendedPilot} />
              </div>
            </div>
          )}
          {view === "extended" && extendedType === "passenger" && (
            <TableView row={extendedRowPassenger} col={trimPassengerRows(extendedPassenger)} />
          )}
          {view === "extended" && extendedType === "crew" && (
            <TableView row={extendedRowCrew} col={extendedCrew} />
          )}
          {view === "extended" && extendedType === "pilot" && (
            <TableView row={extendedRowPilot} col={extendedPilot} />
          )}
          {view === "plane" && (
            <div className="w-full overflow-x-auto">
              <Plane
                version={"view"}
                selectedFlightId={planeID}
                orientation="horizontal"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AllViews;
