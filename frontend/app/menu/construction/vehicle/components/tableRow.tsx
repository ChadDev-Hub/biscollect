"use client";

import React from "react";
import { TruckElectric } from "lucide-react";
import { VehicleReport } from '@/types/construction';
import AddVehicle from './addVehicle';


type Props = {
  key: string | number | null | undefined;
  idx: number;
  item: VehicleReport;

};

const TableRow = ({
  key,
  idx,
  item,
}: Props) => {
  return (
    <tr
      key={key}
      className="border bg-base-200   transition-colors hover:bg-base-200/40"
    >
      <th className="font-medium text-base-content/60 ">
        <div>{idx + 1}</div>
      </th>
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

      <td>
        <AddVehicle isEditing={true} defaultValues={item}/>
      </td>

      
    </tr>
  );
};

export default TableRow;
