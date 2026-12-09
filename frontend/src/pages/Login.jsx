import api from "../services/api";

const handleLogin = async (e) => {
  e.preventDefault();

  try {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    console.log("Backend response:", response.data);

    // We will save the token and redirect
    // after confirming your backend response format.
  } catch (error) {
    console.error(error.response?.data || error.message);
    alert(error.response?.data?.message || "Login failed");
  }
};
 