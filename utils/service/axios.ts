import Axios from "axios";
const instance=Axios.create({
    baseURL:'http://192.168.1.2:3000/api/v1/service',
    headers:{
    "Content-Type": "application/json"
    }
})
export default instance