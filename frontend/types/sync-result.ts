
import { Alert } from './alert';


export type SyncProgress = {
    /** SyncProgress  **/
    syncedName?: string;
    syncedError?: Alert;
    syncedLoading: boolean;
    syncedTotal: number;
    syncedComplete: number;
    syncedProgress: number;
     
}

export type SyncResult = {
    uuid: string;
    is_synced: boolean;
    datetime_synced: string
}