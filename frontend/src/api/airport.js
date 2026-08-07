import axios from "axios";

export const fetchLocations = async () => {
  try {
    const response = await axios.get("http://localhost:3000/location");
    return response.data;
  } catch (error) {
    console.error("Error fetching locations:", error);
    throw error;
  }
};
