"use client";

import React from "react";
import { UserRound } from "lucide-react";
import { ManPowerStatus } from "@/types/construction";
import PersonelForm from "./personel-form";
import SyncIndicator from '../../../../common/components/sync-indicator';
import DeleteRecord from '../../../../common/components/buttons/delete';
import { useAppDispatch } from '@/app/hooks';
import { deleteManPowerStatus } from './personelSlice';


type Props = {
  idx: number;
  item: ManPowerStatus;
};

const TableRow = ({ item, idx }: Props) => {
    const dispatch = useAppDispatch();
    const handleDelete = () => {
        dispatch(deleteManPowerStatus(item.uuid));
    }
  return (
    <tr
      key={idx}
      className="border bg-base-200    transition-colors hover:bg-base-200/40"
    >
      <th className="font-medium text-base-content/60 text-center">
        {idx + 1}
      </th>
      {/* EDIT */}
      <td className="place-items-center">
        
        <PersonelForm isEditing={true} defaultValues={item} />
      </td>
      
      {/* ASSIGNED PERSONNEL */}
      <td>
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound size={16} />
          </div>
          <span className="font-medium">{item.assigned_personnel}</span>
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
      <td className="place-items-center">
        <SyncIndicator isSyncing={item.is_synced}/>
      </td>
        {/* DELETE RECORD */}
      <td>
        <DeleteRecord onClick={handleDelete} />
      </td>
    </tr>
  );
};

export default TableRow;
