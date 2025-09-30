import axioss from "axios";

export const baseUrl = "http://192.168.1.2:3000/api/v1/organizer";

const instance = axioss.create({
  baseURL: baseUrl,                  
  headers: {
    "Content-Type": "application/json"
  }
});

export default instance; 

