import axios from "axios";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

export const API_ENDPOINTS = {
    categories: '/categories/',
    services: '/services/',
    serviceDetail: (serviceId)=>`/services/${serviceId}/`,
    login: `/o/token/`,
    logout:'/o/revoke_token/',
    currentUser:'/users/current-user/',
    register:'/users/',
    changePassword:'/users/change-password/',
    reviews:(serviceId)=>`/services/${serviceId}/reviews`
}

export default axios.create({
    baseURL: BASE_URL,
})