import { AttendanceStatus } from "../../types/construction";
import api from "./interceptor";
import { SyncResult } from "@/types/sync-result";

export const fetchAttendanceStatus = async () => {
  try {
    const cache = await window.caches.open("attendance-status");
    const data = await cache.match("/v1/construction/attendance_status");
    if (data) {
      return (await data.json()) as AttendanceStatus[];
    }
  } catch (error) {
    console.error(error);
  }
};

export const syncConstruction = async (data: FormData) => {
  /**
   * @description:
   * Request that sync Construction data to the server
   * @argument data: FormData
   */
  try {
    const response = await api.post("/v1/construction/sync", data);
    return response.data as SyncResult;
  } catch (error) {
    throw new Error(String(error));
  }
};

export const syncLine = async (data: FormData) => {
  /**
   * @description:
   * Request that sync Line data to the server
   *
   * @argument:
   * FormData
   */
  const response = await api.post("/v1/construction/line_task/sync", data);
  return response.data as SyncResult;
};

export const syncTransformer = async (data: FormData) => {
  /**
   * Syncs a Transformer Task to the server.
   *
   * @param data - The FormData payload containing the transformer task details.
   * @returns The result of the sync operation.
   */
  const response = await api.post("v1/construction/transformer_task/sync", data);
  return response.data as SyncResult;
};



export const syncManpower = async (data:FormData) => {
  /**
   * Syncs a Transformer Task to the server.
   *
   * @param data - The FormData payload containing the transformer task details.
   * @returns The result of the sync operation.
   */
  const response = await api.post("v1/construction/manpower_status/sync", data)
  return response.data as SyncResult;
}

export const syncVehicleReport = async(data:FormData) => {
  /**
   * Syncs a Vehicle Report to the server.
  *
  * @param data - The FormData payload containing the vehicle report details.
  * @returns The result of the sync operation.
  */
  const response = await api.post("v1/construction/vehicle_report/sync", data);
  return response.data as SyncResult;
}


export const syncOther = async(data:FormData)=>{
  const response = await api.post("v1/construction/other_task/sync", data)
  return response.data as SyncResult
}