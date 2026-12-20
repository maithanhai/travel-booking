import axios from "axios";

const BASE_URL = "http://10.17.48.164:8000";

export const API_ENDPOINTS = {
    categories: '/categories/',
    services: '/services/',
    serviceDetail: (serviceId)=>`/services/${serviceId}`

}

export default axios.create({
    baseURL: BASE_URL,
})