"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { getManPowerStatus,filderData } from "./personelSlice";
import {ClipboardList} from "lucide-react"
import Search from '@/app/common/components/search';
import TableRow from './tableRow';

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
    "Edit",
    "Assigned Personnel",
    "Attendance Status",
    "Reason of Absence",
    "Sync",
    "Delete"
  ];
  
  return (
    <div className="flex flex-col gap-4 max-w-6xl w-full">
    <Search
    resetActions={()=>dispatch(getManPowerStatus(cuuid??""))}
    actions={filderData}
    loading={loading ?? false}
    data={manPower}/>
    <div className="overflow-x-auto w-full h-screen ">
      <table className="table table-xs text-sm  table-pin-rows bg-none rounded-box overflow-clip">
      <thead>
        <tr className=" text-xs text-center uppercase tracking-wider text-base-content/60 ">
          {tableColumn.map((col, idx) => (
            <th key={idx} className="font-semibold">
              {col}
            </th>
          ))}
        </tr>
      </thead>

      <tbody className="text-center">
        {manPower.map((item, idx:number) => (
            <TableRow key={idx} item={item} idx={idx}  />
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
    </div>
    
  
    
  );
};

export default ManPowerStatusContainer;
