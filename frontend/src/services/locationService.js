
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function saveUserLocation() {
    const accessToken = localStorage.getItem("access_token");

    if (!accessToken) {
        throw new Error("Access token missing. Please log in again.");
    }

    const response = await fetch(
        `${API_URL}/auth/session/current`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || "Could not retrieve login session"
        );
    }

    console.log("Login location:", data.location);

    return data;
}
