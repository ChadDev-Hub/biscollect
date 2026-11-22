
import { AttendanceStatus } from '../../types/construction';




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