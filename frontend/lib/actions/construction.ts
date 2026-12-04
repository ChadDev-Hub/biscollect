
import { AttendanceStatus, SyncConstructionRecord, ConstructionType } from '../../types/construction';
import api from './interceptor';




export const fetchAttendanceStatus = async() =>{
    try {
        const cache = await window.caches.open("attendance-status")
    const data = await cache.match("/v1/construction/attendance_status")
    if (data){
        return await data.json() as AttendanceStatus[]
    }
    } catch (error) {
        console.error(error)
    } 
}

export const syncConstruction = async(data: FormData) => {
    try{
        const response = await api.post("/v1/construction/sync", data)
        return response.data
    } catch (error) {
        console.error(error)
        return null
    }
} 

