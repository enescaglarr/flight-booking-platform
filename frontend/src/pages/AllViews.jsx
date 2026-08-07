import { getExtendedView, getTabularView } from "../api/fetch";
import { useEffect, useState } from "react";
import TableView from "../components/TableView";
import Header from "../components/Header";
import Plane from "../components/Plane";
import { useNavigate, useLocation } from "react-router-dom";

function AllViews() {
  const [tabular, setTabular] = useState([]);
  const [extendedPilot, setExtendedPilot] = useState([]);
  const [extendedCrew, setExtendedCrew] = useState([]);
  const [extendedPassenger, setExtendedPassenger] = useState([]);
  const [extendedView, setExtendedView] = useState([]);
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
    "Parent1",
    "Parent2",
  ];

  useEffect(() => {

    if (!planeID) {
      if (userRole === "admin") {
        navigate("/admin");
      }
      else {
        navigate("/user-dashboard", { state: { role: userRole } });
      }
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
    if (type === "extended") {
      setExtendedView([extendedRowPassenger, extendedPassenger]);
    }
  }

  function extendedHandler(type) {
    if (type === "passenger") {
      setExtendedView([extendedRowPassenger, extendedPassenger]);
    } else if (type === "crew") {
      setExtendedView([extendedRowCrew, extendedCrew]);
    } else {
      setExtendedView([extendedRowPilot, extendedPilot]);
    }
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

  function arraysEqual(a, b) {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (a.length !== b.length) return false;

    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }


  function exportDownload() {
    if (arraysEqual(extendedView[0], extendedRowPassenger) && arraysEqual(extendedView[1], extendedPassenger)) {
      const passengerJson = JSON.stringify(extendedPassenger);
      downloadJSON(passengerJson);
    }
    else if (arraysEqual(extendedView[0], extendedRowCrew) && arraysEqual(extendedView[1], extendedCrew)) {
      const crewJson = JSON.stringify(extendedCrew);
      downloadJSON(crewJson);
    }
    else if (arraysEqual(extendedView[0], extendedRowPilot) && arraysEqual(extendedView[1], extendedPilot)) {
      const pilotJson = JSON.stringify(extendedPilot);
      downloadJSON(pilotJson);
    }


  }

  return (
    <>
      <Header />
      <div className="flex justify-between ">
        <div className="flex gap-2 m-2">
          <div
            onClick={() => viewHandler("tabular")}
            className="btn btn-accent"
          >
            Tabular View
          </div>
          <div
            onClick={() => viewHandler("extended")}
            className="btn btn-accent"
          >
            Extended View
          </div>
          <div onClick={() => viewHandler("plane")} className="btn btn-accent">
            Plane View
          </div>
          <div onClick={() => navigate("/user-dashboard", { state: { role: userRole } })} className="btn">Main Page</div>

        </div>
        {view === "extended" && (
          <div className="flex">
            <div onClick={() => exportDownload()} className="btn m-2">
              Export
            </div>
            <div className="dropdown dropdown-left dropdown-end m-1">
              <div tabIndex={0} role="button" className="btn m-1">
                Person Type
              </div>
              <ul
                tabIndex={0}
                className="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-52"
              >
                <li>
                  <p onClick={() => extendedHandler("passenger")}>Passenger</p>
                </li>
                <li>
                  <p onClick={() => extendedHandler("crew")}>Crew</p>
                </li>
                <li>
                  <p onClick={() => extendedHandler("pilot")}>Pilot</p>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {view === "tabular" && <TableView row={tabularRows} col={tabular} />}
      {view === "extended" && (
        <TableView row={extendedView[0]} col={extendedView[1]} />
      )}
      {view === "plane" && (
        <Plane version={"view"} selectedFlightId={planeID} />
      )}
    </>
  );
}

export default AllViews;
