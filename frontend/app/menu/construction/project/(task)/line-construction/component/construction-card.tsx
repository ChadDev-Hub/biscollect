// frontend/components/LineConstruction.tsx
"use client";

import {
  CloudCheck,
  CloudAlert,
  CalendarDays,
  UtilityPole,
  LineSquiggle,
} from "lucide-react";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAppDispatch } from "@/app/hooks";
import { pushUrl } from "@/app/common/slice/navigationSlice";
import { LineConstructionType } from "@/types/construction";
import RangeField from "@/app/common/components/form-field-components/range-field";
import { updateLineConstructionPctAcc } from "../../../components/constructionTaskSlice";

type Props = {
  children: React.ReactNode;
  data: LineConstructionType;
};

const ConstructionCardTask = ({
  children,
  data: {
    uuid,
    date_accomplished,
    description,
    task,
    is_synced,
    datetime_synced,
    conductor,
    neutral,
    pct_acc,
  },
}: Props) => {
  const currentPath = usePathname();
  const dispatch = useAppDispatch();
  const params = useSearchParams();

  const handleNavigate = () => {
    dispatch(pushUrl(`${currentPath}?${params.toString()}`));
  };
  const handlePctAccomplished = (value: number) => {
    dispatch(
      updateLineConstructionPctAcc({
        uuid: uuid,
        pct_acc: value,
      }),
    );
  };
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
      hover:shadow-2xl
      hover:border-primary
      active:shadow-2xl 
      active:border-primary"
    >
      <div className="h-1.5 w-full bg-linear-to-r from-primary mb-3 to-secondary rounded-t-2xl" />

      <div className="card-body p-0">
        <div className=" flex items-center  gap-3 mb-5">
          <div className="p-2.5 glass  text-primary rounded-xl mt-0.5">
            <UtilityPole className="w-5 h-5" />
          </div>
          {/* TITLE */}
          <div className="flex flex-col">
            <h1 className=" text-[12px] font-bold text-base-content tracking-wide mt-0.5 card-title">
              {task}
            </h1>

            <label className="text-xs font-bold text-base-content label ">
              <CalendarDays className="inline-block mr-1 size-3 " />
              {date_accomplished}
            </label>
          </div>

          {/* SYNC INDICATOR */}
          <div className="flex-1  flex justify-end items-center">
            <div
              className="btn btn-ghost btn-circle tooltip tooltip-left tooltip-info"
              title={is_synced ? "Synced" : "Not Synced"}
            >
              <div className="tooltip-content">
                <div className="p-2 text-center">
                  <h1 className="text-sm font-bold">
                    {is_synced ? "Synced" : "Not Synced"}
                  </h1>
                  <p className="text-xs italic">
                    {is_synced ? `${datetime_synced}` : ""}
                  </p>
                </div>
              </div>
              {is_synced ? (
                <CloudCheck className="w-5 h-5 text-success" />
              ) : (
                <CloudAlert className="w-5 h-5 text-warning" />
              )}
            </div>
          </div>
        </div>

        {/* DESCRIPTION */}

        <p className="text-xs italic text-base-content">{description}</p>

        <div className="divider my-1 opacity-60"></div>
        {/* CONDUCTOR */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-base-200/40 border border-base-200">
            <div className="p-2.5 glass text-primary rounded-xl mt-0.5">
              <LineSquiggle className="w-5 h-5" />
            </div>
            <div className="flex-1 flex flex-col">
              <label className="text-[10px] label font-bold">Conductor</label>
              <p className="text-xs italic">{conductor}</p>
            </div>
          </div>
          {/* NEUTRAL */}
          <div className="flex items-center gap-2.5 p-2 rounded-xl bg-base-200/40 border border-base-200">
            <div className="p-2.5 glass text-primary rounded-xl mt-0.5">
              <LineSquiggle className="w-5 h-5" />
            </div>
            <div className="flex-1 flex flex-col">
              <label className="text-[10px] label font-bold">Conductor</label>
              <p className="text-xs italic">{neutral}</p>
            </div>
          </div>
        </div>

        <div className="divider my-1 opacity-60"></div>
        {/* PERCENT ACC  */}
        <div>
          <label className="flex w-full justify-between">
            <span>Percent Accomplished</span>
            <span>{`${pct_acc}%`}</span>
          </label>
          <RangeField
            className="range-xs w-full"
            min={0}
            max={100}
            value={pct_acc ?? undefined}
            onChange={handlePctAccomplished}
          />
        </div>
        {/* CARD ACTIONS */}
        <div className="card-actions justify-end">
          {children}
          <Link
            onClick={handleNavigate}
            href={`${currentPath}/line-construction/full-detail?uuid=${uuid}`}
            className="btn btn-primary btn-sm"
          >
            Full Detail
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ConstructionCardTask;
