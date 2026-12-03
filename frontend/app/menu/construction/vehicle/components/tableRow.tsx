"use client";

import React from "react";
import { TruckElectric } from "lucide-react";
import { VehicleReport } from "@/types/construction";
import AddVehicle from "./addVehicle";
import SyncIndicator from "@/app/common/components/sync-indicator";
import DeleteRecord from '@/app/common/components/buttons/delete';
import {useAppDispatch } from "@/app/hooks";
import { deleteVehicleReport } from './vehicleSlice';


type Props = {
  idx: number;
  item: VehicleReport;
};

const TableRow = ({  idx, item }: Props) => {
  const dispatch = useAppDispatch();
  const handleDelete = () => {
    dispatch(deleteVehicleReport(item.uuid));
  }
  return (
    <tr
      key={idx}
      className="border bg-base-200   transition-colors hover:bg-base-200/40"
    >
      <th className="font-medium text-base-content/60 ">
        <div>{idx + 1}</div>
      </th>

      {/* EDIT REPORT */}
      <td>
        <AddVehicle isEditing={true} defaultValues={item} />
      </td>

      {/* Vehicle Name  */}
      <td className="flex gap-2 items-center text-center p-4">
        <div className="flex border p-1 size-6 items-center justify-center rounded-full bg-primary/10 text-primary ">
          <TruckElectric size={16} />
        </div>
        <span className="font-medium">{item.vehicle_name}</span>
      </td>

      {/* MILEAGE START */}
      <td>
        <div>{item.mileage_start}</div>
      </td>

      {/* MILEAGE END */}

      <td>
        <div>{item.mileage_end}</div>
      </td>

      {/* TOTAL MILEAGE */}
      <td>
        <div>{item.total_mileage}</div>
      </td>

      <td className="place-items-center">
        {/* SYNC INDICATOR */}
        <SyncIndicator isSyncing={item.is_synced} />
      </td>

      <td> 
        <DeleteRecord onClick={handleDelete}/>
      </td>
    </tr>
  );
};

export default TableRow;
