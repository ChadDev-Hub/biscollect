"use client";

import React, { useEffect } from "react";
import { useAppSelector, useAppDispatch } from "@/app/hooks";

import { ClipboardList, TruckElectric } from "lucide-react";
import { fetchVehicleReport } from "./vehicleSlice";
import { useSearchParams } from "next/navigation";

const VehicleReportTable = () => {
  const { data, loading } = useAppSelector((state) => state.vehicleReport);
  const params = useSearchParams();
  const cuuid = params.get("cuuid");
  const dispatch = useAppDispatch();

  const columns = [
    "Item",
    "Vehicle Name",
    "Mileage Start",
    "Mileage End",
    "Total Mileage",
  ];
  useEffect(() => {
    if (cuuid) {
      dispatch(fetchVehicleReport(cuuid));
    }
  }, [cuuid, dispatch]);

  // FETCH INITIAL DATA
  return (
    <div className="overflow-x-auto h-screen w-full max-w-6xl">
      <table className="table table-xs text-sm  table-pin-rows bg-none">
        <thead>
          <tr className=" text-xs uppercase tracking-wider text-base-content/60 ">
            {columns.map((col, idx) => (
              <th key={idx} className="font-semibold text-center ">
                {col}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="border border-gray-50 text-center">
          {data.map((item) => (
            <tr
              key={item.id}
              className="border bg-base-200  transition-colors hover:bg-base-200/40"
            >
              <th className="font-medium text-base-content/60 ">
                <div>{item.id}</div>
              </th>
              {/* Vehicle Name  */}
              <td className="flex gap-2 items-center ">
                <div className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary ">
                  <TruckElectric size={16} />
                </div>
                <span  className="font-medium">{item.vehicle_name}</span>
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
            </tr>
          ))}

          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="py-12 text-center">
                <div className="flex flex-col items-center gap-2 text-base-content/40">
                  <ClipboardList size={32} strokeWidth={1.5} />
                  <p className="font-medium">No Vehicle records found</p>
                  <span className="text-xs">
                    Vehicle records will appear here.
                  </span>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default VehicleReportTable;
