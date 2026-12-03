"use client";

import React, { useRef, useEffect } from "react";
import { X, UserRoundPlus, User, NotebookPen, Pencil } from "lucide-react";
import { useForm, SubmitHandler } from "react-hook-form";
import { ManPowerStatus } from "@/types/construction";
import InputField from "@/app/common/components/form-field-components/input-field";
import SelectInputField from "@/app/common/components/form-field-components/select-input-field";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import {
  getAttendanceStatus,
  addManPowerStatus,
  editManPowerStatus,
} from "./personelSlice";
import { Select } from "@/types/select-type";
import TextAreaField from "@/app/common/components/form-field-components/text-area-field";
import { useSearchParams } from "next/navigation";
import { useAlert } from "@/app/common/components/alert";

type Props = {
  isEditing?: boolean;
  defaultValues?: ManPowerStatus;
};

const PersonelForm = ({ defaultValues, isEditing }: Props) => {
  const { showAlert } = useAlert();
  const dispatch = useAppDispatch();
  const attendanceStatus = useAppSelector((state) => state.manPower.attendance);
  const modalRef = useRef<HTMLDialogElement>(null);
  const params = useSearchParams();
  const cuuid = params.get("cuuid");

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitSuccessful, errors },
  } = useForm<ManPowerStatus>({
    defaultValues: {
      cuuid: cuuid ?? "",
    },
  });

  const handleOpenModal = () => {
    if (modalRef.current) {
      modalRef.current.showModal();
    }
  };
  const handleCloseModal = () => {
    if (modalRef.current) {
      modalRef.current.close();
    }
  };

  // GET ATTENDANCE STATUS
  useEffect(() => {
    const fetchData = async () => {
      dispatch(getAttendanceStatus());
    };
    fetchData();
  }, [dispatch]);

  const onSubmit: SubmitHandler<ManPowerStatus> = async (data) => {
    const manPowerData: ManPowerStatus = {
      ...data,
      uuid: isEditing ? data.uuid : crypto.randomUUID(),
      is_synced: false,
      is_deleted: false,
    };
    if (isEditing) {
      await dispatch(editManPowerStatus(manPowerData)).unwrap();
    } else {
      await dispatch(addManPowerStatus(manPowerData)).unwrap();
    }
  };

  useEffect(() => {
    if (isEditing)
      reset({
        ...defaultValues,
        attendance_status: attendanceStatus.find(
          (item) => item.status === defaultValues?.attendance_status,
        )?.id,
      });
  }, [defaultValues, isEditing, reset, attendanceStatus]);

  useEffect(() => {
    const submissionComplete = () => {
      if (isSubmitSuccessful) {
        if (isEditing) {
          showAlert("Successfully Updated Personnel", "success");
        } else {
          showAlert("Successfully Added Personnel", "success");
        }
        handleCloseModal();
        reset();
      }
    };
    submissionComplete();
  }, [isSubmitSuccessful, showAlert, reset, isEditing]);

  return (
    <>
      <button
        onClick={handleOpenModal}
        className={`btn btn-primary group btn-sm hover:text-accent ${isEditing && "btn-xs btn-circle p-1"}`}
      >
        {isEditing ? (
          <Pencil className="size-4 group-hover:fill-accent/50 group-hover:stroke-accent" />
        ) : (
          <label className="flex gap-2 items-center">
            <UserRoundPlus className="size-5 group-hover:fill-accent/50 group-hover:stroke-accent" />{" "}
            <span>Add Personnel</span>
          </label>
        )}
      </button>
      <dialog ref={modalRef} className="modal">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="modal-box relative space-y-4"
        >
          <h3 className="font-bold text-lg text-center">
            {isEditing ? "Edit Personnel" : "Add Personnel"}
          </h3>
          <button
            type="button"
            onClick={handleCloseModal}
            className="btn btn-sm btn-circle absolute right-2 top-2 group"
          >
            <X
              className="size-5 
           group-active:rotate-360
           group-active:fill-error/50
            group-active:stroke-error
            group-hover:rotate-360 duration-1000 transition-transform group-hover:fill-error/50 group-hover:stroke-error"
            />
          </button>
          {/* INPUTS  */}
          <div>
            {/* ASSIGNED PERSONNEL */}
            <InputField
              Icon={User}
              label="Assigned Personnel"
              register={register}
              name="assigned_personnel"
              required
              error={errors.assigned_personnel?.message}
            />

            {/* ATTENDANCE STATUS */}
            <SelectInputField
              register={register}
              name="attendance_status"
              label="Attendance Status"
              required
              Icon={NotebookPen}
              options={attendanceStatus.map(
                (item): Select => ({
                  id: item.id,
                  name: item.status,
                }),
              )}
              error={errors.attendance_status?.message}
              valueasNumber
            />

            {/* REASON OF ABSENCE */}
            <TextAreaField
              register={register}
              name="reason_of_absence"
              label="Reason of Absence"
            />
          </div>

          <div className="modal-action">
            <button type="submit" className="btn btn-primary">
              Add Personnel
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
};

export default PersonelForm;
