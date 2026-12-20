import axios from "axios";

const BASE_URL = "http://192.168.1.48:8000";

export const API_ENDPOINTS = {
    'categories':'/categories/',
    'services':'/services/',

}

export default axios.create({
    baseURL: BASE_URL,
})