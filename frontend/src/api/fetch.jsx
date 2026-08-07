import axios from "axios";

export async function planeView(plane) {
  try {
    const response = await axios.get(
      `http://localhost:3000/planeView/${plane}`
    );
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}
export async function getTabularView(plane) {
  try {
    const response = await axios.get(
      `http://localhost:3000/tabularView/${plane}`
    );
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getExtendedView(plane) {
  try {
    const response = await axios.get(
      `http://localhost:3000/extendedView/${plane}`
    );
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getAllInfo() {
  try {
    const response = await axios.get(`http://localhost:3000/flight`);
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getAllPassengers() {
  try {
    const response = await axios.get(`http://localhost:3000/passengers`);
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getAllCabinCrew() {
  try {
    const response = await axios.get(`http://localhost:3000/cabinCrew`);
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getAllFlightCrew() {
  try {
    const response = await axios.get(`http://localhost:3000/pilot`);
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getUserRole(token) {
  try {
    const response = await axios.get(`http://localhost:3000/login`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log(response.data);
    return response.data;
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getSignUp(token, name, age, gender, nationality, email) {
  try {
    await axios.post(
      `http://localhost:3000/signUp`,
      {
        name: name,
        age: age,
        gender: gender,
        nationality: nationality,
        email: email,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    console.log("valid");
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}

export async function getAllLocation() {
  try {
    const response = await axios.get(`http://localhost:3000/location`);
    console.log(response.data);
    return response.data; // Assuming the server responds with data you want to return
  } catch (error) {
    // Handle the error appropriately
    console.error("Error fetching plane data:", error);
    throw error; // Re-throwing the error or handling it as needed
  }
}