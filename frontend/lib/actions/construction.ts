import {
  AttendanceStatus,
} from "../../types/construction";
import api from "./interceptor";
import { SyncResult } from '@/types/sync-result';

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
  try {
    const response = await api.post("/v1/construction/sync", data);
    return response.data as SyncResult;
  } catch (error) {
    throw new Error(String(error));
  }
};

export const syncLine = async (data: FormData) => {
  try {
    const response = await api.post(
      "/v1/construction/line_task/sync",
      data,
    );
    return response.data as SyncResult;
  } catch (error) {
    throw new Error(String(error));
  }
};
