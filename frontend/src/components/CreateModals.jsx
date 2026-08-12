import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { getAllLocation } from '../api/fetch.jsx';

const MultiSelectDropdown = ({ formFieldName, options, selectedOptions, setSelectedOptions }) => {
    const handleChange = (e) => {
        const isChecked = e.target.checked;
        const option = e.target.value;

        const selectedOptionSet = new Set(selectedOptions);

        if (isChecked) {
            selectedOptionSet.add(option);
        } else {
            selectedOptionSet.delete(option);
        }

        const newSelectedOptions = Array.from(selectedOptionSet);

        setSelectedOptions(newSelectedOptions);
    };

    return (
        <div className="dropdown dropdown-hover relative">
            <label tabIndex="0" className="btn m-1">
                {options[0]}
            </label>
            <ul tabIndex="0" className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-52 z-50 max-h-60 overflow-y-auto">
                {options.map((option) => (
                    <li key={option}>
                        <label className="flex items-center cursor-pointer px-2 py-1">
                            <input
                                type="checkbox"
                                name={formFieldName}
                                value={option}
                                className="checkbox checkbox-primary mr-2"
                                onChange={handleChange}
                                checked={selectedOptions.includes(option)}
                            />
                            <span>{option}</span>
                        </label>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const SuccessModal = ({ closeModal, flightNumber }) => {
    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                <h3 className="font-bold text-lg text-gray-800">Success</h3>
                <p className="py-4">Your flight has been successfully created</p>
                <p className="py-2">Flight Number: {flightNumber}</p>
                <p className="py-4">Please refresh the page to see your flight!</p>
                <div className="flex justify-end">
                    <button className="btn btn-primary text-white border-none" onClick={closeModal}>Close</button>
                </div>
            </div>
        </div>,
        document.body
    );
};

const CreateFlightModal = ({ closeModal }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [locationData, setLocationData] = useState([]);
    const [countries, setCountries] = useState([]);
    const [sourceCities, setSourceCities] = useState([]);
    const [sourceAirports, setSourceAirports] = useState([]);
    const [destinationCities, setDestinationCities] = useState([]);
    const [destinationAirports, setDestinationAirports] = useState([]);
    const [flightSourceCountry, setFlightSourceCountry] = useState('');
    const [flightSourceCity, setFlightSourceCity] = useState('');
    const [sourceAirport, setSourceAirport] = useState('');
    const [flightDestinationCountry, setFlightDestinationCountry] = useState('');
    const [flightDestinationCity, setFlightDestinationCity] = useState('');
    const [destinationAirport, setDestinationAirport] = useState('');
    const [vehicleType, setVehicleType] = useState('');
    const [date, setDate] = useState('');
    const [automaticSelection, setAutomaticSelection] = useState(true);
    const [seniorPilots, setSeniorPilots] = useState([]);
    const [juniorPilots, setJuniorPilots] = useState([]);
    const [traineePilots, setTraineePilots] = useState([]);
    const [seniorAttendants, setSeniorAttendants] = useState([]);
    const [juniorAttendants, setJuniorAttendants] = useState([]);
    const [chefs, setChefs] = useState([]);
    const [sharedFlightCompany, setSharedFlightCompany] = useState('');
    const [enableInputs, setEnableInputs] = useState(false);
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessages, setErrorMessages] = useState({
        flightSourceCountry: '',
        flightSourceCity: '',
        sourceAirport: '',
        flightDestinationCountry: '',
        flightDestinationCity: '',
        destinationAirport: '',
        vehicleType: '',
        date: '',
        seniorPilots: '',
        juniorPilots: '',
        traineePilots: '',
        seniorAttendants: '',
        juniorAttendants: '',
        chefs: '',
        sharedFlightCompany: '',
    });

    const [flightDetails, setFlightDetails] = useState({
        distance: '',
        duration: '',
        flightID: '',
        possibleCrew: {
            seniorPilots: [],
            juniorPilots: [],
            traineePilots: [],
            seniorAttendants: [],
            juniorAttendants: [],
            chefs: []
        },
    });


    const airlines = [
        ["AA", "American Airlines"],
        ["UA", "United Airlines"],
        ["DL", "Delta Air Lines"],
        ["BA", "British Airways"],
        ["AF", "Air France"],
        ["LH", "Lufthansa"],
        ["EK", "Emirates Airlines"],
        ["PC", "Pegasus Airlines"],
        ["QR", "Qatar Airways"],
        ["TK", "Turkish Airlines"],
        ["SQ", "Singapore Airlines"],
        ["CX", "Cathay Pacific"],
        ["QF", "Qantas Airways"],
        ["EY", "Etihad Airways"],
        ["JL", "Japan Airlines"],
        ["NH", "All Nippon Airways"],
        ["AI", "Air India"],
        ["AS", "Alaska Airlines"],
        ["KL", "KLM Royal Dutch Airlines"],
    ];

    useEffect(() => {
        const fetchLocations = async () => {
            const data = await getAllLocation();
            setLocationData(data);
            setCountries([...new Set(data.map(location => location.country_name))].sort());
        };

        fetchLocations();
    }, []);

    useEffect(() => {
        if (flightSourceCountry) {
            const filteredCities = locationData
                .filter(location => location.country_name === flightSourceCountry)
                .map(location => location.city_name);
            setSourceCities([...new Set(filteredCities)].sort());
        } else {
            setSourceCities([]);
        }
    }, [flightSourceCountry, locationData]);

    useEffect(() => {
        if (flightSourceCity) {
            const filteredAirports = locationData
                .filter(location => location.city_name === flightSourceCity)
                .map(location => `${location.airport_name} (${location.airport_code})`);
            setSourceAirports(filteredAirports);
        } else {
            setSourceAirports([]);
        }
    }, [flightSourceCity, locationData]);

    useEffect(() => {
        if (flightDestinationCountry) {
            const filteredCities = locationData
                .filter(location => location.country_name === flightDestinationCountry)
                .map(location => location.city_name);
            setDestinationCities([...new Set(filteredCities)].sort());
        } else {
            setDestinationCities([]);
        }
    }, [flightDestinationCountry, locationData]);

    useEffect(() => {
        if (flightDestinationCity) {
            const filteredAirports = locationData
                .filter(location => location.city_name === flightDestinationCity)
                .map(location => `${location.airport_name} (${location.airport_code})`);
            setDestinationAirports(filteredAirports);
        } else {
            setDestinationAirports([]);
        }
    }, [flightDestinationCity, locationData]);

    const isValidDate = (dateStr) => {
        const dateTimeRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
        if (!dateTimeRegex.test(dateStr)) return false;

        const [datePart, timePart] = dateStr.split(' ');
        const [year, month, day] = datePart.split('-').map(Number);
        const [hours, minutes, seconds] = timePart.split(':').map(Number);

        const dateObj = new Date(year, month - 1, day, hours, minutes, seconds);
        const now = new Date();

        if (dateObj <= now) return false;
        if (month < 1 || month > 12) return false;
        if (day < 1 || day > 31) return false;
        if (hours < 0 || hours > 23) return false;
        if (minutes < 0 || minutes > 59) return false;
        if (seconds < 0 || seconds > 59) return false;

        return true;
    };

    const handleNext = (e) => {
        e.preventDefault();
        const errors = {
            flightSourceCountry: '',
            flightSourceCity: '',
            sourceAirport: '',
            flightDestinationCountry: '',
            flightDestinationCity: '',
            destinationAirport: '',
            vehicleType: '',
            date: ''
        };

        if (flightSourceCountry === '') {
            errors.flightSourceCountry = 'Please select a source country.';
        }
        if (flightSourceCity === '') {
            errors.flightSourceCity = 'Please select a source city.';
        }
        if (sourceAirport === '') {
            errors.sourceAirport = 'Please select a source airport.';
        }
        if (flightDestinationCountry === '') {
            errors.flightDestinationCountry = 'Please select a destination country.';
        }
        if (flightDestinationCity === '') {
            errors.flightDestinationCity = 'Please select a destination city.';
        }
        if (flightSourceCity === flightDestinationCity) {
            errors.flightDestinationCity = 'Source city and destination city cannot be the same.';
        }
        if (destinationAirport === '') {
            errors.destinationAirport = 'Please select a destination airport.';
        }
        if (vehicleType === '') {
            errors.vehicleType = 'Please select a vehicle type.';
        }
        if (date === '') {
            errors.date = 'Please enter a date.';
        } else if (!isValidDate(date)) {
            errors.date = 'Date must be in the format "2025-01-20 23:11:12" and later than now.';
        }

        setErrorMessages(errors);
        setFormError('');

        const hasErrors = Object.values(errors).some((error) => error !== '');

        if (!hasErrors) {
            setIsSubmitting(true);
            // Send the first part of the flight information to the backend
            fetch('http://localhost:3000/flight/first/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    source: sourceAirport.split('(')[1].split(')')[0], // Extract airport code
                    destination: destinationAirport.split('(')[1].split(')')[0], // Extract airport code
                    vehicleType: parseInt(vehicleType.replace('level', '')),
                    date_time: new Date(date).toISOString(),

                }),
            })
                .then(async response => {
                    const data = await response.json();
                    if (!response.ok) {
                        throw new Error(data.error || data.message || 'Could not create flight for these conditions.');
                    }
                    if (!data.pilots || !data.crews) {
                        throw new Error('Incomplete data from server');
                    }

                    const seniorPilotsOptions = data.pilots.filter(pilot => pilot.sen_level === 'S').map(pilot => `${pilot.personel_id} (S)`);
                    const juniorPilotsOptions = data.pilots.filter(pilot => pilot.sen_level === 'J').map(pilot => `${pilot.personel_id} (J)`);
                    const traineePilotsOptions = data.pilots.filter(pilot => pilot.sen_level === 'T').map(pilot => `${pilot.personel_id} (T)`);

                    const seniorAttendantsOptions = data.crews.filter(crew => crew.att_type === 'S').map(crew => `${crew.personel_id} (S)`);
                    const juniorAttendantsOptions = data.crews.filter(crew => crew.att_type === 'J').map(crew => `${crew.personel_id} (J)`);
                    const chefsOptions = data.crews.filter(crew => crew.att_type === 'C').map(crew => `${crew.personel_id} (C)`);


                    setFlightDetails({
                        distance: data.distance,
                        duration: data.duration,
                        flightID: data.flightID,
                        plane_id: data.plane_id,
                        possibleCrew: {
                            seniorPilots: seniorPilotsOptions,
                            juniorPilots: juniorPilotsOptions,
                            traineePilots: traineePilotsOptions,
                            seniorAttendants: seniorAttendantsOptions,
                            juniorAttendants: juniorAttendantsOptions,
                            chefs: chefsOptions
                        }
                    });
                    setCurrentStep(2);
                })
                .catch(error => {
                    console.error('Error:', error);
                    setFormError(error.message);
                })
                .finally(() => setIsSubmitting(false));
        } else {
            console.log("Form has errors. Please fix them before proceeding.");
        }
    };

    const handleBack = () => {
        setFormError('');
        setCurrentStep(1);
    };

    const handleSelectionChange = (e) => {
        if (e.target.value === "automatic") {
            setSeniorPilots([]);
            setJuniorPilots([]);
            setTraineePilots([]);
            setSeniorAttendants([]);
            setJuniorAttendants([]);
            setChefs([]);
        }
        setAutomaticSelection(e.target.value === "automatic");
    };

    const handleRadioChange = (e) => {
        setEnableInputs(e.target.value === "yes");
    };

    const handleSecondStepSubmit = (e) => {
        e.preventDefault();
        const errors = {
            seniorPilots: '',
            juniorPilots: '',
            traineePilots: '',
            seniorAttendants: '',
            juniorAttendants: '',
            chefs: '',
            sharedFlightCompany: ''
        };

        if (!automaticSelection) {
            const selectedVehicleLevel = parseInt(vehicleType.replace('level', ''));
            const selectedDuration = parseFloat(flightDetails.duration);

            const seniorAttendantsRequired = selectedVehicleLevel;
            const juniorAttendantsRequired = selectedVehicleLevel * 4;
            let chefsRequired = 0;

            if (selectedDuration >= 12) {
                chefsRequired = 2;
            } else if (selectedDuration >= 4) {
                chefsRequired = 1;
            }
            if (seniorPilots.length !== 1) {
                errors.seniorPilots = 'Please select exactly 1 senior pilot.';
            }
            if (juniorPilots.length !== 1) {
                errors.juniorPilots = 'Please select exactly 1 junior pilot.';
            }
            if (traineePilots.length > 2) {
                errors.traineePilots = 'You can select at most 2 trainee pilots.';
            }

            if (seniorAttendants.length !== seniorAttendantsRequired) {
                errors.seniorAttendants = `Please select ${seniorAttendantsRequired} senior attendant${seniorAttendantsRequired > 1 ? 's' : ''}.`;
            }
            if (juniorAttendants.length !== juniorAttendantsRequired) {
                errors.juniorAttendants = `Please select ${juniorAttendantsRequired} junior attendant${juniorAttendantsRequired > 1 ? 's' : ''}.`;
            }
            if (chefs.length !== chefsRequired) {
                errors.chefs = `Please select ${chefsRequired} chef${chefsRequired > 1 ? 's' : ''}.`;
            }
        }

        if (enableInputs && !sharedFlightCompany) {
            errors.sharedFlightCompany = 'Please select a shared flight company.';
        }

        setErrorMessages(errors);
        setFormError('');

        const hasErrors = Object.values(errors).some((error) => error !== '');

        if (!hasErrors) {
            const selectedPilots = [...seniorPilots, ...juniorPilots, ...traineePilots].map(pilot => pilot.split(' ')[0]);
            const selectedAttendants = [...seniorAttendants, ...juniorAttendants, ...chefs].map(attendant => attendant.split(' ')[0]);

            let sharedFlightCompanyName = null;
            let sharedFlightCompanyCode = null;

            if (enableInputs && sharedFlightCompany) {
                const selectedCompany = airlines.find(([code]) => code === sharedFlightCompany);
                if (selectedCompany) {
                    const [code, name] = selectedCompany;
                    sharedFlightCompanyName = name;
                    sharedFlightCompanyCode = code;
                }
            }

            setIsSubmitting(true);
            // Send the second part of the flight information to the backend
            fetch('http://localhost:3000/flight/second/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    flight_number: flightDetails.flightID,
                    distance: flightDetails.distance,
                    duration: flightDetails.duration,
                    source: sourceAirport.split('(')[1].split(')')[0],
                    destination: destinationAirport.split('(')[1].split(')')[0],
                    date: new Date(date).toISOString(),
                    vehicleType: parseInt(vehicleType.replace('level', '')),
                    pilots: automaticSelection ? [] : selectedPilots,
                    crew: automaticSelection ? [] : selectedAttendants,
                    shared_flight_company_name: enableInputs ? sharedFlightCompanyName : null,
                    shared_flight_company_id: enableInputs ? sharedFlightCompanyCode : null,
                    planeID: flightDetails.plane_id
                }),
            })
                .then(async response => {
                    const data = await response.json();
                    if (!response.ok) {
                        throw new Error(data.error || data.message || 'Could not finalize flight creation.');
                    }
                    setShowSuccessModal(true);
                })
                .catch(error => {
                    console.error('Error:', error);
                    setFormError(error.message);
                })
                .finally(() => setIsSubmitting(false));
        } else {
            console.log("Form has errors. Please fix them before proceeding.");
        }
    };

    const closeSuccessModal = () => {
        setShowSuccessModal(false);
        closeModal();
    };

    return (
        <>
            {createPortal(
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    onClick={closeModal}
                >
                <div
                    id="create_flight_modal"
                    className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto p-6"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-lg text-gray-800">Create Flight</h3>
                        <button className="btn btn-sm btn-circle btn-ghost" onClick={closeModal} aria-label="Close">✕</button>
                    </div>
                    {formError && (
                        <div className="alert alert-error text-white mt-4">
                            <span>{formError}</span>
                        </div>
                    )}
                    {currentStep === 1 ? (
                        <form onSubmit={handleNext}>
                            <div className="py-5">
                                <label className="block mb-2">Flight Source:</label>
                                <div className="flex space-x-4">
                                    <select className="select select-bordered w-full max-w-xs" value={flightSourceCountry} onChange={(e) => setFlightSourceCountry(e.target.value)}>
                                        <option value="" disabled>Select Country</option>
                                        {countries.map(country => (
                                            <option key={country} value={country}>{country}</option>
                                        ))}
                                    </select>
                                    <select className="select select-bordered w-full max-w-xs" value={flightSourceCity} onChange={(e) => setFlightSourceCity(e.target.value)} disabled={!flightSourceCountry}>
                                        <option value="" disabled>Select City</option>
                                        {sourceCities.map(city => (
                                            <option key={city} value={city}>{city}</option>
                                        ))}
                                    </select>
                                </div>
                                {(errorMessages.flightSourceCountry || errorMessages.flightSourceCity) && <p className="text-red-500">{errorMessages.flightSourceCountry || errorMessages.flightSourceCity}</p>}
                            </div>
                            <div className="py-5">
                                <label className="block mb-2">Source Airport Name:</label>
                                <select className="select select-bordered w-full max-w-xs" value={sourceAirport} onChange={(e) => setSourceAirport(e.target.value)} disabled={!flightSourceCity}>
                                    <option value="" disabled>Select Airport</option>
                                    {sourceAirports.map(airport => (
                                        <option key={airport} value={airport}>{airport}</option>
                                    ))}
                                </select>
                                {errorMessages.sourceAirport && <p className="text-red-500">{errorMessages.sourceAirport}</p>}
                            </div>
                            <div className="py-5">
                                <label className="block mb-2">Flight Destination:</label>
                                <div className="flex space-x-4">
                                    <select className="select select-bordered w-full max-w-xs" value={flightDestinationCountry} onChange={(e) => setFlightDestinationCountry(e.target.value)}>
                                        <option value="" disabled>Select Country</option>
                                        {countries.map(country => (
                                            <option key={country} value={country}>{country}</option>
                                        ))}
                                    </select>
                                    <select className="select select-bordered w-full max-w-xs" value={flightDestinationCity} onChange={(e) => setFlightDestinationCity(e.target.value)} disabled={!flightDestinationCountry}>
                                        <option value="" disabled>Select City</option>
                                        {destinationCities.map(city => (
                                            <option key={city} value={city}>{city}</option>
                                        ))}
                                    </select>
                                </div>
                                {(errorMessages.flightDestinationCountry || errorMessages.flightDestinationCity) && <p className="text-red-500">{errorMessages.flightDestinationCountry || errorMessages.flightDestinationCity}</p>}
                            </div>
                            <div className="py-5">
                                <label className="block mb-2">Destination Airport Name:</label>
                                <select className="select select-bordered w-full max-w-xs" value={destinationAirport} onChange={(e) => setDestinationAirport(e.target.value)} disabled={!flightDestinationCity}>
                                    <option value="" disabled>Select Airport</option>
                                    {destinationAirports.map(airport => (
                                        <option key={airport} value={airport}>{airport}</option>
                                    ))}
                                </select>
                                {errorMessages.destinationAirport && <p className="text-red-500">{errorMessages.destinationAirport}</p>}
                            </div>
                            <div className="py-5">
                                <label className="block mb-2">Vehicle Type:</label>
                                <select className="select select-bordered w-full max-w-xs" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
                                    <option value="" disabled>Select Vehicle Type</option>
                                    <option value="level1">Level 1 </option>
                                    <option value="level2">Level 2</option>
                                    <option value="level3">Level 3</option>
                                    <option value="level4">Level 4</option>
                                </select>
                                {errorMessages.vehicleType && <p className="text-red-500">{errorMessages.vehicleType}</p>}
                            </div>
                            <div className="py-5">
                                <label className="block mb-2">Date:</label>
                                <input type="text" placeholder="2025-01-20 23:11:12" className="input input-bordered w-full max-w-xs" value={date} onChange={(e) => setDate(e.target.value)} />
                                {errorMessages.date && <p className="text-red-500">{errorMessages.date}</p>}
                            </div>
                            <div className="flex justify-end">
                                <button className="btn btn-lg btn-primary text-white border-none" type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Loading...' : 'Next'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <form onSubmit={handleSecondStepSubmit}>
                            <div className="space-y-4">
                                <label className="block mb-2">Assign Cabin and Flight Crew</label>
                                <div className="flex items-center space-x-4">
                                    <div className="form-control">
                                        <label className="label cursor-pointer">
                                            <span className="label-text mr-2">Automatic</span>
                                            <input type="radio" name="crew-selection" className="radio checked:bg-green-500" value="automatic" onChange={handleSelectionChange} checked={automaticSelection} />
                                        </label>
                                    </div>
                                    <div className="form-control">
                                        <label className="label cursor-pointer">
                                            <span className="label-text mr-2">Manual</span>
                                            <input type="radio" name="crew-selection" className="radio checked:bg-red-500" value="manual" onChange={handleSelectionChange} />
                                        </label>
                                    </div>
                                </div>
                                {!automaticSelection && (
                                    <div className="space-y-10">
                                        <div className="flex space-x-4">
                                            <div className="w-1/3">
                                                <label className="block mb-2">Select Senior Pilots:</label>
                                                <MultiSelectDropdown
                                                    formFieldName="seniorPilots"
                                                    options={flightDetails.possibleCrew.seniorPilots}
                                                    selectedOptions={seniorPilots}
                                                    setSelectedOptions={setSeniorPilots}
                                                />
                                                {errorMessages.seniorPilots && <p className="text-red-500">{errorMessages.seniorPilots}</p>}
                                            </div>
                                            <div className="w-1/3">
                                                <label className="block mb-2">Select Junior Pilots:</label>
                                                <MultiSelectDropdown
                                                    formFieldName="juniorPilots"
                                                    options={flightDetails.possibleCrew.juniorPilots}
                                                    selectedOptions={juniorPilots}
                                                    setSelectedOptions={setJuniorPilots}
                                                />
                                                {errorMessages.juniorPilots && <p className="text-red-500">{errorMessages.juniorPilots}</p>}
                                            </div>
                                            <div className="w-1/3">
                                                <label className="block mb-2">Select Trainee Pilots:</label>
                                                <MultiSelectDropdown
                                                    formFieldName="traineePilots"
                                                    options={flightDetails.possibleCrew.traineePilots}
                                                    selectedOptions={traineePilots}
                                                    setSelectedOptions={setTraineePilots}
                                                />
                                                {errorMessages.traineePilots && <p className="text-red-500">{errorMessages.traineePilots}</p>}
                                            </div>
                                        </div>
                                        <div className="flex space-x-4">
                                            <div className="w-1/3">
                                                <label className="block mb-2">Select Senior Attendants:</label>
                                                <MultiSelectDropdown
                                                    formFieldName="seniorAttendants"
                                                    options={flightDetails.possibleCrew.seniorAttendants}
                                                    selectedOptions={seniorAttendants}
                                                    setSelectedOptions={setSeniorAttendants}
                                                />
                                                {errorMessages.seniorAttendants && <p className="text-red-500">{errorMessages.seniorAttendants}</p>}
                                            </div>
                                            <div className="w-1/3">
                                                <label className="block mb-2">Select Junior Attendants:</label>
                                                <MultiSelectDropdown
                                                    formFieldName="juniorAttendants"
                                                    options={flightDetails.possibleCrew.juniorAttendants}
                                                    selectedOptions={juniorAttendants}
                                                    setSelectedOptions={setJuniorAttendants}
                                                />
                                                {errorMessages.juniorAttendants && <p className="text-red-500">{errorMessages.juniorAttendants}</p>}
                                            </div>
                                            <div className="w-1/3">
                                                <label className="block mb-2">Select Chefs:</label>
                                                <MultiSelectDropdown
                                                    formFieldName="chefs"
                                                    options={flightDetails.possibleCrew.chefs}
                                                    selectedOptions={chefs}
                                                    setSelectedOptions={setChefs}
                                                />
                                                {errorMessages.chefs && <p className="text-red-500">{errorMessages.chefs}</p>}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-4 mb-10 py-10">
                                <label className="block mb-2">Shared Flight Info (Optional)</label>
                                <div className="flex items-center space-x-4">
                                    <div className="form-control">
                                        <label className="label cursor-pointer">
                                            <span className="label-text mr-2">Yes</span>
                                            <input type="radio" name="radio-10" className="radio checked:bg-green-500" value="yes" onChange={handleRadioChange} />
                                        </label>
                                    </div>
                                    <div className="form-control">
                                        <label className="label cursor-pointer">
                                            <span className="label-text mr-2">No</span>
                                            <input type="radio" name="radio-10" className="radio checked:bg-red-500" value="no" onChange={handleRadioChange} defaultChecked />
                                        </label>
                                    </div>
                                </div>
                                {enableInputs && (
                                    <div className="flex space-x-10">
                                        <div>
                                            <label className="block mb-2">Select Shared Flight Company:</label>
                                            <select className="select select-bordered w-full max-w-xs" value={sharedFlightCompany} onChange={(e) => setSharedFlightCompany(e.target.value)}>
                                                <option value="" disabled>Select Shared Flight Company</option>
                                                {airlines.map(([code, name]) => (
                                                    <option key={code} value={code}>{name} ({code})</option>
                                                ))}
                                            </select>
                                            {errorMessages.sharedFlightCompany && <p className="text-red-500">{errorMessages.sharedFlightCompany}</p>}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-between">
                                <button className="btn" type="button" onClick={handleBack} disabled={isSubmitting}>Back</button>
                                <button className="btn btn-lg btn-primary text-white border-none" type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? 'Loading...' : 'Submit'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
                </div>,
                document.body
            )}
            {showSuccessModal && <SuccessModal closeModal={closeSuccessModal} flightNumber={flightDetails.flightID} />}
        </>
    );
};

const CreateModals = ({ modalType, closeModal }) => {
    switch (modalType) {
        case 'Flights':
            return <CreateFlightModal closeModal={closeModal} />;
        default:
            return null;
    }
};

export default CreateModals;
