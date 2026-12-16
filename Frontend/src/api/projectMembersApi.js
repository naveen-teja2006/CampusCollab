import axios from "axios";

const API_URL = "http://localhost:3000/api";

export const getProjectMembers = async (projectId) => {
    const token = localStorage.getItem("userToken");

    const response = await axios.get(
        `${API_URL}/projects/${projectId}/members`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return response.data;
};