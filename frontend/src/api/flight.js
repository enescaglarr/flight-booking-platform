import axios from "axios";

const bookTicket = async (
  token,
  flightId,
  seatInfo = null,
  affPassExists = null,
  affiliatedPassengerId = null,
  isBusiness = null,
  extraBaggage = 0
) => {
  try {
    const response = await axios.post(
      "http://localhost:3000/bookTicket",
      {
        flightId,
        seatInfo,
        affPassExists,
        affiliatedPassengerId,
        isBusiness,
        extraBaggage,
      },
      {
        headers: {
          Content_Type: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error booking ticket:", error);
    throw error;
  }
};

const getFlightsFromToOn = async (token, source, destination, date) => {
  try {
    const response = await axios.get(
      "http://localhost:3000/getFlightsFromToOn/",
      {
        params: {
          source: source,
          destination: destination,
          date_time: date,
        },
        headers: {
          Content_Type: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data.flights;
  } catch (error) {
    console.error("Error fetching flights:", error);
    throw error;
  }
};

const getUpcomingFlights = async (dateTime, token) => {
  try {
    const response = await axios.get(
      "http://localhost:3000/getUserFlights/Upcoming",
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        params: {
          date_time: dateTime,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching upcoming flights:", error);
    throw error;
  }
};

const getPreviousFlights = async (dateTime, token) => {
  try {
    const response = await axios.get(
      "http://localhost:3000/getUserFlights/Previous",
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        params: {
          date_time: dateTime,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching previous flights:", error);
    throw error;
  }
};

const cancelFlight = async (token, flightId) => {
  try {
    const response = await axios.delete(
      `http://localhost:3000/cancelFlight/${flightId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error canceling flight:", error);
    throw error;
  }
};

export {
  bookTicket,
  getFlightsFromToOn,
  getUpcomingFlights,
  getPreviousFlights,
  cancelFlight,
};
