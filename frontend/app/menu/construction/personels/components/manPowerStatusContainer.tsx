"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { getManPowerStatus,filderData } from "./personelSlice";
import {ClipboardList, UserRound} from "lucide-react"

import Search from '@/app/common/components/search';


const ManPowerStatusContainer = () => {
  const params = useSearchParams();
  const cuuid = params.get("cuuid");
  const {manPower,loading,} = useAppSelector((state) => state.manPower);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const fetchData = () => {
      if (!cuuid) return;
      dispatch(getManPowerStatus(cuuid));
    };
    fetchData();
  }, [dispatch, cuuid]);
  const tableColumn = [
    "Item",
    "Assigned Personnel",
    "Attendance Status",
    "Reason of Absence",
  ];
  return (
    <>
    <Search
    resetActions={()=>dispatch(getManPowerStatus(cuuid??""))}
    actions={filderData}
    loading={loading ?? false}
    data={manPower}/>
    <div className="overflow-x-auto w-full h-screen max-w-6xl">
      <table className="table table-xs text-sm  table-pin-rows bg-none rounded-box overflow-clip">
      <thead>
        <tr className=" text-xs uppercase tracking-wider text-base-content/60 ">
          {tableColumn.map((col, idx) => (
            <th key={idx} className="font-semibold">
              {col}
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {manPower.map((item, idx:number) => (
          <tr
            key={item.id}
            className="border-b border-base-200 transition-colors hover:bg-base-200/40"
          >
            <th className="font-medium text-base-content/60">
              {idx + 1}
            </th>

            <td>
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound size={16} />
                </div>
                <span className="font-medium">
                  {item.assigned_personnel}
                </span>
              </div>
            </td>

            <td>
              <span
                className={`badge badge-sm font-medium ${
                  item.attendance_status === "Present"
                    ? "badge-success"
                    : item.attendance_status === "Absent"
                      ? "badge-error"
                      : item.attendance_status === "On Leave"
                        ? "badge-warning"
                        : "badge-info"
                }`}
              >
                {item.attendance_status}
              </span>
            </td>

            <td className="max-w-xs text-base-content/60">
              {item.reason_of_absence || (
                <span className="italic opacity-40">____</span>
              )}
            </td>
          </tr>
        ))}

        {manPower.length === 0 && (
          <tr>
            <td colSpan={tableColumn.length} className="py-12 text-center">
              <div className="flex flex-col items-center gap-2 text-base-content/40">
                <ClipboardList size={32} strokeWidth={1.5} />
                <p className="font-medium">No attendance records found</p>
                <span className="text-xs">
                  Attendance records will appear here.
                </span>
              </div>
            </td>
          </tr>
        )}
      </tbody>
    </table>
    </div>
    </>
    
  
    
  );
};

export default ManPowerStatusContainer;
