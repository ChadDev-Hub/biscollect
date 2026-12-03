"use client";

import React, { useEffect } from "react";
import { useAppSelector, useAppDispatch } from "@/app/hooks";
import { ClipboardList } from "lucide-react";
import { fetchVehicleReport, filterVehicle } from "./vehicleSlice";
import { useSearchParams } from "next/navigation";
import TableRow from "./tableRow";
import Search from "@/app/common/components/search";

const VehicleReportTable = () => {
  const { data, loading } = useAppSelector((state) => state.vehicleReport);
  const params = useSearchParams();
  const cuuid = params.get("cuuid");
  const dispatch = useAppDispatch();

  const columns = [
    "Item",
    "Edit",
    "Vehicle Name",
    "Mileage Start",
    "Mileage End",
    "Total Mileage",
    "Sync",
    "Delete"
  ];
  useEffect(() => {
    if (cuuid) {
      dispatch(fetchVehicleReport(cuuid));
    }
  }, [cuuid, dispatch]);

  // FETCH INITIAL DATA
  return (
    <div className="max-w-6xl flex flex-col gap-4 w-full">
      <Search
        data={data}
        placeholder="Search Vehicle Report"
        loading={loading}
        actions={filterVehicle}
        resetActions={() => dispatch(fetchVehicleReport(cuuid ?? ""))}
      />
      <div className="overflow-x-auto h-screen w-full ">
      

      <table className="table table-xs text-sm  table-pin-rows bg-none rounded-box overflow-clip">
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
          {data.map((item, idx: number) => (
            <TableRow key={idx} idx={idx} item={item} />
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

    </div>
    
  );
};

export default VehicleReportTable;
