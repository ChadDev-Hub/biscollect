"use client";
import React from "react";
import { OtherTaskType } from "@/types/construction";
import Link from "next/link";
import RangeField from "@/app/common/components/form-field-components/range-field";
import { usePathname, useSearchParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { pushUrl } from "@/app/common/slice/navigationSlice";
import { Hammer, CalendarDays } from "lucide-react";
import SyncIndicator from "@/app/common/components/sync-indicator";
import { updateOtherTaskPctAcc, deleteOtherTask } from "./otherTaskAsyncThunk";
import Delete from '@/app/common/components/buttons/delete';

type Props = {
  data: OtherTaskType;
};
const OtherTaskCard = ({ data}: Props) => {
  const currentPath = usePathname();
  const dispatch = useAppDispatch();
  const params = useSearchParams();

  const handlepctAcomplished = (value: number) => {
    dispatch(
      updateOtherTaskPctAcc({
        uuid: data.uuid,
        pct_acc: value,
      }),
    );
  };
  const handleNavigate = () => {
    dispatch(pushUrl(`${currentPath}?${params.toString()}`));
  };
  const handleDelete = () => {
    dispatch(deleteOtherTask({uuid: data.uuid}))
  }
  return (
    <div
      className="
    card 
    w-full max-w-md
     p-4 bg-base-100 
     shadow-md border
      border-base-200 
      transition-all 
      duration-300 
      group 
      relative
      hover:shadow-2xl
      hover:border-primary
      active:shadow-2xl 
      active:border-primary"
    >
      <div className="h-1.5 w-full bg-linear-to-r from-primary mb-3 to-secondary rounded-t-2xl" />
      <div className="card-body p-0">
        <div className=" flex items-center  gap-3 mb-5">
          <div className="p-2.5 glass  text-primary rounded-xl mt-0.5">
            <Hammer className="w-5 h-5" />
          </div>
          {/* TITLE */}
          <div className="flex flex-col">
            <h1 className=" text-[12px] font-bold text-base-content tracking-wide mt-0.5 card-title">
              {data.task}
            </h1>

            <label className="text-xs font-bold text-base-content label ">
              <CalendarDays className="inline-block mr-1 size-3 " />
              {data.date}
            </label>
          </div>
          {/* SYNC INDICATOR */}
          <SyncIndicator
            isSyncing={data.is_synced}
            className="absolute right-4 top-8"
          />
        </div>
        {/* DIVIDER */}
        <div className="divider my-1 opacity-60"></div>
        <p>Description</p>
        <p className="text-xs italic text-base-content">{data.description}</p>
        <div className="divider my-1 opacity-60"></div>
        {/* PCT ACCOMPLISHED */}

        <label className="flex w-full justify-between">
          <span>Percent Accomplished</span>
          <span>{`${data.pct_acc ?? 0}%`}</span>
        </label>

        <RangeField
          className="range-xs w-full"
          min={0}
          max={100}
          value={data.pct_acc ?? 0}
          onChange={handlepctAcomplished}
        />

        {/* FULLD DETAIL */}
        <div className="card-actions justify-end">
          <Delete onClick={handleDelete}/>
          <Link
            onClick={handleNavigate}
            href={`${currentPath}/line-construction/full-detail?uuid=${data.uuid}`}
            className="btn btn-primary btn-sm"
          >
            Full Detail
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OtherTaskCard;
