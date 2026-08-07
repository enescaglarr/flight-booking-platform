import React, { useState, useEffect, useRef } from 'react';
import Table from "../components/Table.jsx";
import { useNavigate } from 'react-router-dom';
import CreateModals from "../components/CreateModals.jsx";
import { getAllInfo, getAllPassengers, getAllCabinCrew, getAllFlightCrew, getAllLocation } from '../api/fetch.jsx';
import dashboardBackground from "../assets/dashboard-background.jpg";

function Admin() {
    const navigate = useNavigate();
    const optionDropdownRef = useRef(null);
    const [selectedOption, setSelectedOption] = useState('Flights');
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [flights, setFlights] = useState([]);
    const [passengers, setPassengers] = useState([]);
    const [cabinCrew, setCabinCrew] = useState([]);
    const [flightCrew, setFlightCrew] = useState([]);
    const [locations, setLocations] = useState([]);
    const [currentEntries, setCurrentEntries] = useState([]);
    const [entryCount, setEntryCount] = useState(50);

    const handleSelectChange = (option) => {
        setSelectedOption(option);
        setSearchTerm("");
        setEntryCount(50);
        optionDropdownRef.current?.removeAttribute("open");
    };

    const handleCreateClick = () => {
        setShowModal(true);
        setModalType('Flights');
    };

    const closeModal = () => {
        setShowModal(false);
        setModalType("");
    };

    const loadMoreEntries = () => {
        setEntryCount(entryCount + 50);
    };

    const handleLogout = () => {
        localStorage.removeItem("authToken");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userName");
        navigate("/login");
    };

    useEffect(() => {
        const userRole = localStorage.getItem("userRole");
        if (userRole !== "admin") {
            navigate("/user-dashboard");
        }
        else {
            async function fetchData() {
                try {
                    const fetchedFlights = await getAllInfo();
                    const processedFlights = fetchedFlights.map(flight => {
                        const {
                            flightNumber, destination, source, duration, distance, date_time,
                            plane_id, shared_flight_company_id, shared_flight_company_name,
                            crew, pilots, seats
                        } = flight;
                        const crewMembers = Array.isArray(crew) ? crew.join(', ') : '';
                        const pilotMembers = Array.isArray(pilots) ? pilots.join(', ') : '';
                        const seatCount = Array.isArray(seats) ? seats.length : 0;
                        return {
                            flightNumber, destination, source, duration, distance, date_time,
                            plane_id, shared_flight_company_id, shared_flight_company_name,
                            crew: crewMembers, pilots: pilotMembers, seats: seatCount
                        };
                    });
                    setFlights(processedFlights);

                    const [
                        fetchedPassengers,
                        fetchedCabinCrew,
                        fetchedFlightCrew,
                        fetchedLocations
                    ] = await Promise.all([
                        getAllPassengers(),
                        getAllCabinCrew(),
                        getAllFlightCrew(),
                        getAllLocation()
                    ]);

                    setLocations(fetchedLocations);
                    setPassengers(processPassengers(fetchedPassengers));
                    setCabinCrew(processCabinCrew(fetchedCabinCrew));
                    setFlightCrew(processFlightCrew(fetchedFlightCrew));

                } catch (error) {
                    console.error('Error fetching data:', error);
                }
            }

            fetchData();
        }
    }, []);

    function processPassengers(fetchedPassengers) {
        const passengerMap = new Map(fetchedPassengers.map(p => [p.passenger_id, p.name]));
        return fetchedPassengers.map(passenger => {
            const flightNumbers = Array.isArray(passenger.flights) ? passenger.flights.join(', ') : '';
            const parent1Name = passenger.parent1 ? passengerMap.get(passenger.parent1) : "";
            const parent2Name = passenger.parent2 ? passengerMap.get(passenger.parent2) : "";
            let status = passenger.age < 3 ? "Child" : "Adult";
            let parentName = [parent1Name, parent2Name].filter(Boolean).join(" & ");
            return {
                ...passenger,
                flights: flightNumbers,
                status,
                parentName
            };
        });
    }

    function processCabinCrew(fetchedCabinCrew) {
        return fetchedCabinCrew.map(crew => {
            const {
                crewID, name, age, gender, nationality, attendant_type,
                knownLanguages, flights, menu, email
            } = crew;
            const flightNumbers = Array.isArray(flights) ? flights.join(', ') : '';
            const languages = Array.isArray(knownLanguages) ? knownLanguages.join(', ') : '';
            const menuItems = Array.isArray(menu) ? menu.join(', ') : '';
            return {
                crewID, name, age, gender, nationality, attendant_type,
                knownLanguages: languages, flights: flightNumbers, menu: menuItems, email
            };
        });
    }

    function processFlightCrew(fetchedFlightCrew) {
        return fetchedFlightCrew.map(pilot => {
            const {
                pilotID, name, age, gender, nationality, sen_level,
                veh_rest, maxRange, knownLanguages, flights, email
            } = pilot;
            const flightNumbers = Array.isArray(flights) ? flights.join(', ') : '';
            const languages = Array.isArray(knownLanguages) ? knownLanguages.join(', ') : '';
            return {
                pilotID, name, age, gender, nationality, sen_level,
                veh_rest, maxRange, knownLanguages: languages, flights: flightNumbers, email
            };
        });
    }

    useEffect(() => {
        let rows = [];

        switch (selectedOption) {
            case 'Flights':
                const destinationCodes = new Set();
                if (searchTerm) {
                    locations.forEach(location => {
                        if (location.city_name.toLowerCase().includes(searchTerm.toLowerCase()) || location.country_name.toLowerCase().includes(searchTerm.toLowerCase())) {
                            destinationCodes.add(location.airport_code);
                        }
                    });
                }

                rows = flights.filter(flight => {
                    if (!searchTerm) return true;
                    return destinationCodes.has(flight.destination);
                }).map(flight => [
                    flight.flightNumber,
                    flight.destination,
                    flight.source,
                    flight.duration,
                    flight.distance,
                    flight.date_time,
                    flight.plane_id,
                    flight.crew,
                    flight.pilots,
                    flight.shared_flight_company_id,
                    flight.shared_flight_company_name,
                    flight.seats
                ]);
                break;
            case 'Passenger':
                rows = passengers.filter(passenger => {
                    if (!searchTerm) return true;
                    return passenger.name.toLowerCase().includes(searchTerm.toLowerCase());
                }).map(passenger => [
                    passenger.passenger_id,
                    passenger.flights,
                    passenger.name,
                    passenger.age,
                    passenger.gender,
                    passenger.nationality,
                    passenger.budget,
                    passenger.status,
                    passenger.parentName,
                    passenger.email
                ]);
                break;
            case 'Cabin Crew':
                rows = cabinCrew.filter(crew => {
                    if (!searchTerm) return true;
                    return crew.name && crew.name.toLowerCase().includes(searchTerm.toLowerCase());
                }).map(crew => [
                    crew.crewID,
                    crew.name,
                    crew.age,
                    crew.gender,
                    crew.nationality,
                    crew.attendant_type,
                    crew.knownLanguages,
                    crew.flights,
                    crew.menu,
                    crew.email
                ]);
                break;
            case 'Flight Crew':
                rows = flightCrew.filter(pilot => {
                    if (!searchTerm) return true;
                    return pilot.name && pilot.name.toLowerCase().includes(searchTerm.toLowerCase());
                }).map(pilot => [
                    pilot.pilotID,
                    pilot.name,
                    pilot.age,
                    pilot.gender,
                    pilot.nationality,
                    pilot.sen_level,
                    pilot.veh_rest,
                    pilot.maxRange,
                    pilot.knownLanguages,
                    pilot.flights,
                    pilot.email
                ]);
                break;
            default:
                break;
        }

        setCurrentEntries(rows.slice(0, entryCount));
    }, [selectedOption, flights, passengers, cabinCrew, flightCrew, locations, searchTerm, entryCount]);

    let cols = [];

    switch (selectedOption) {
        case 'Flights':
            cols = ['Flight Number', 'Destination', 'Source', 'Duration', 'Distance', 'Date & Time', 'Plane ID', 'Crew', 'Pilots', 'Shared Flight Company ID', 'Shared Flight Company Name', 'Seats Taken'];
            break;
        case 'Passenger':
            cols = ['Passenger ID', 'Flight Numbers', 'Name', 'Age', 'Gender', 'Nationality', 'Budget', 'Status', 'Parent Name', 'Email'];
            break;
        case 'Cabin Crew':
            cols = ['Crew ID', 'Name', 'Age', 'Gender', 'Nationality', 'Attendant Type', 'Known Languages', 'Flights', 'Menu', 'Email'];
            break;
        case 'Flight Crew':
            cols = ['Pilot ID', 'Name', 'Age', 'Gender', 'Nationality', 'Pilot Seniority Level', 'Pilot Vehicle Restriction', 'Pilot Allowed Range', 'Known Languages', 'Flights', 'Email'];
            break;
        default:
            break;
    }

    return (
        <div
            className="min-h-screen bg-cover bg-center bg-no-repeat bg-fixed py-6"
            style={{ backgroundImage: `url(${dashboardBackground})` }}
        >
        <div className="test bg-white/85 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/40 mx-6 p-2">
            <div className="flex justify-end pt-4 px-6">
                <button
                    className="btn btn-outline btn-error bg-white"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>
            <div className="flex justify-between items-center">
                <div className="m-8">
                    <details className="dropdown" ref={optionDropdownRef}>
                        <summary className="m-1 btn btn-outline btn-primary bg-white">Select ({selectedOption})</summary>
                        <ul className="p-2 shadow menu dropdown-content z-[1] bg-base-100 rounded-box w-52">
                            <li onClick={() => handleSelectChange('Flights')}><a className={selectedOption === 'Flights' ? 'font-bold' : ''}>Flights</a></li>
                            <li onClick={() => handleSelectChange('Passenger')}><a className={selectedOption === 'Passenger' ? 'font-bold' : ''}>Passenger</a></li>
                            <li onClick={() => handleSelectChange('Cabin Crew')}><a className={selectedOption === 'Cabin Crew' ? 'font-bold' : ''}>Cabin Crew</a></li>
                            <li onClick={() => handleSelectChange('Flight Crew')}><a className={selectedOption === 'Flight Crew' ? 'font-bold' : ''}>Flight Crew</a></li>
                        </ul>
                    </details>
                </div>
                <div className="m-8">
                    <label className="input input-bordered input-primary flex items-center gap-2 bg-white">
                        <input type="text" className="grow" placeholder="Search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 opacity-70"><path fillRule="evenodd" d="M9.965 11.026a5 5 0 1 1 1.06-1.06l2.755 2.754a.75.75 0 1 1-1.06 1.06l-2.755-2.754ZM10.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z" clipRule="evenodd" /></svg>
                    </label>
                </div>
                <div className="m-8">
                    <button className="btn btn-primary text-white border-none" onClick={handleCreateClick}>Create Flight!</button>
                </div>
            </div>
            <Table rows={currentEntries} cols={cols} />
            {currentEntries.length < flights.length && (
                <div className="flex justify-center my-4">
                    <button className="btn btn-outline btn-primary bg-white" onClick={loadMoreEntries}>Load More</button>
                </div>
            )}
            <CreateModals modalType={modalType} closeModal={closeModal} />
        </div>
        </div>
    );
}

export default Admin;
