"use client";

import type { ConstructionType } from "@/types/construction";
import Link from "next/link";
import { useAppDispatch } from "@/app/hooks";
import { pushUrl } from "@/app/common/slice/navigationSlice";
import { usePathname } from "next/navigation";
import { ArrowRightIcon, TruckIcon, HardHat,CalendarDays,  CloudCheck, CloudAlert } from "lucide-react";
import DeleteRecord from '@/app/common/components/buttons/delete';
import { deleteConstructionActivity } from './construction-slice';

type Props = {
  data: ConstructionType;
};

const ConstructionCard = ({ data}: Props) => {
  const dispatch = useAppDispatch();
  const currentPath = usePathname();
  const handleClick = () => {
    dispatch(pushUrl(currentPath));
  };
  const handleDelete = () => {
    if (!data.uuid) {
      console.log("No UUID ")
      return
    };
    dispatch(deleteConstructionActivity({
      uuid:data.uuid
    }))
  }
  return (
    <div
      className="card relative w-full min-w-xs hover:shadow-2xl 
      active:shadow-2xl active:border-primary 
      focus-within:shadow-2xl focus-within:border-primary
      max-w-md  p-4 bg-base-100 shadow-md border border-base-200 hover:border-primary transition-all duration-300 "
    >
      <DeleteRecord iconOnly className="absolute btn-xs right-2 top-2 btn-circle p-1 hover:ring active:ring tooltip tooltip-left tooltip-accent" onClick={handleDelete}/>
      <div className="card-body rounded-box p-5 gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`size-11 rounded-xl flex items-center
              justify-center shrink-0 bg-primary/10 text-primary
             `}
            >
              <HardHat className="size-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-xs  leading-tight ">
                {data.activity}
              </h3>
              <p className="text-xs text-base-content/50 mt-1">
                Project #{data.id ?? "N/A"}
              </p>
            </div>
          </div>

          {/* Sync status */}
          {data.is_synced ? (
            <span
              data-tip="Synced"
              className="badge hover:cursor-pointer badge-success tooltip tooltip-info tooltip-left badge-outline gap-1"
            >
              <CloudCheck size={15} />
            </span>
          ) : (
            <span
              data-tip="Not Synced"
              className="badge hover:cursor-pointer tooltip tooltip-info tooltip-left badge-warning badge-outline gap-1"
            >
              <CloudAlert size={15} />
            </span>
          )}
          
        </div>

        <div className="flex items-center gap-2 text-xs text-base-content/50">
          <CalendarDays size={15} />
          <time dateTime={data.date}>
            {new Date(data.date).toLocaleDateString("en-PH", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </time>
          
        </div>

        {/* Description */}
        <p className="text-sm text-base-content/70 leading-relaxed line-clamp-3">
          {data.description}
        </p>

        <div className="divider my-0 opacity-60" />

        {/* Footer */}
        <div className="flex items-center justify-between gap-2">
          {/* VEHICLE ROUTES */}

          <Link
            onClick={handleClick}
            href={`/menu/construction/vehicle?cuuid=${data.uuid}`}
            className="btn btn-success text-xs group"
          >
            <TruckIcon size={20} className="group-hover:fill-primary-content group-hover:stroke-primary" /> Vehicle
          </Link>
            {/* PERSONEL ROUTES */}


          <Link
            onClick={handleClick}
            href={`/menu/construction/personels?cuuid=${data.uuid}`}
            className="btn btn-success text-xs group"
          >
            <HardHat size={20} className="group-hover:fill-primary-content group-hover:stroke-primary" /> Personel
          </Link>


            {/* TASK ROUTES */}
          <Link
            onClick={handleClick}
            href={`/menu/construction/project?cuuid=${data.uuid}`}
            className="text-xs flex font-semibold text-primary
              opacity-70 hover:opacity-100 transition-opacity duration-500  group active:opacity-100 focus-within:opacity-100"
          >
            View Task{" "}
            <span className="group-hover:translate-x-2 group-active:translate-x-2 transition-transform duration-500">
              <ArrowRightIcon size={15} />
            </span>
          </Link>

          
        </div>
      </div>
    </div>
  );
};

export default ConstructionCard;
