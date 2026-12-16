import axios from "axios";
import API_BASE_URL from "./api";
const API_URL = API_BASE_URL;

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