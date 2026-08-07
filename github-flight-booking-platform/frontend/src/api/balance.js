import axios from "axios";

const getUserBalance = async (token) => {
  try {
    const response = await axios.get("http://localhost:3000/getUserBalance/", {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching user balance:", error);
    throw error;
  }
};

const addToBalance = async (token, amount) => {
  try {
    const response = await axios.post(
      "http://localhost:3000/addToBalance",
      { amount },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error adding to balance:", error);
    throw error;
  }
};

export { getUserBalance, addToBalance };
