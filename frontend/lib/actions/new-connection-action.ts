import api from "./interceptor";
import { SyncResponseType } from "@/types/response";

export async function SyncNewConnection(newConnection: FormData) {
    const res = await api.put("/v1/new_connection/sync", newConnection);
    return res.data as SyncResponseType;
}
