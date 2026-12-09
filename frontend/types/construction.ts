import { TransformerInstallation } from "@/types/transformer";

export type AttendanceStatus = {
  id: number;
  status: string;
};

export type ConstructionType = {
  id?: number;
  uuid: string;
  activity: string;
  description: string;
  date: string;
  is_synced?: boolean;
  is_deleted?: boolean;
  datetime_deleted?: string;
  datetime_synced?: string;
};

export type ManPowerStatus = {
  id?: number;
  uuid: string;
  cuuid: string;
  assigned_personnel: string;
  attendance_status?: string | number;
  reason_of_absence?: string;
  is_deleted?: boolean;
  is_synced?: boolean;
  datetime_deleted?: string;
  datetime_synced?: string;
};

export type VehicleReport = {
  id?: number;
  uuid: string;
  cuuid: string;
  vehicle_name: string;
  mileage_start: number;
  mileage_end: number;
  total_mileage?: number;
  is_synced?: boolean;
  datetime_synced?: string;
  is_deleted?: boolean;
  datetime_deleted?: boolean;
};

export type LineConstructionType = {
  id?: number;
  uuid: string;
  cuuid: string;
  date_accomplished: string;
  task: "Line Construction";
  type: "Line Extension" | "New Line";
  line_type: "Primary" | "Secondary" | "Underbuilt";
  description: string;
  phasing: string;
  pole_assembly: string;
  conductor: number | string;
  neutral: number | string;
  lat: number;
  lon: number;
  image: File;
  is_synced: boolean;
  datetime_synced?: string;
  is_deleted?: boolean;
  datetime_deleted?: string;
  pct_acc?: number;
};

export type SyncConstructionRecord<Constructions extends ConstructionType> =
  Constructions & {
    lines?: LineConstructionType[];
    transformers?: TransformerInstallation[];
    vehicle_report?: VehicleReport[];
    manpower_status?: ManPowerStatus[];
  };

export type OtherTaskType = {
  id?: number;
  uuid: string;
  cuuid: string;
  task: "Other Task";
  date: string;
  description: string;
  latitude: number;
  longitude: number;
  image: File;
  is_synced: boolean;
  datetime_synced?: string;
  is_deleted?: boolean;
  datetime_deleted?: string;
  pct_acc?: number;
};
