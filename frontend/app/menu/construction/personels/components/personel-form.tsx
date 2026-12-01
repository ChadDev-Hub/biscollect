"use client";

import React, { useRef, useEffect } from "react";
import { X, UserRoundPlus, User, NotebookPen } from "lucide-react";
import { useForm, SubmitHandler } from "react-hook-form";
import { ManPowerStatus } from "@/types/construction";
import InputField from "@/app/common/components/form-field-components/input-field";
import SelectInputField from "@/app/common/components/form-field-components/select-input-field";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { getAttendanceStatus, addManPowerStatus } from "./personelSlice";
import { Select } from "@/types/select-type";
import TextAreaField from "@/app/common/components/form-field-components/text-area-field";
import { useSearchParams } from "next/navigation";
import { useAlert } from "@/app/common/components/alert";

const PersonelForm = () => {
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
    formState: { isSubmitSuccessful },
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

  const onSubmit: SubmitHandler<ManPowerStatus> = (data) => {
    const manPowerData: ManPowerStatus = {
      ...data,
      uuid: crypto.randomUUID(),
      is_synced: false,
      is_deleted: false
    };
    dispatch(addManPowerStatus(manPowerData));
  };
  
  useEffect(() => {
    const submissionComplete = () => {
      if (isSubmitSuccessful) {
        showAlert("Successfully Added Personnel", "success");
        handleCloseModal();
        reset();
      }
    };
    submissionComplete();
  }, [isSubmitSuccessful, showAlert, reset]);

  return (
    <>
      <button
        onClick={handleOpenModal}
        className="btn btn-primary group btn-sm hover:text-accent"
      >
        <UserRoundPlus className="size-5 group-hover:fill-accent/50 group-hover:stroke-accent" />{" "}
        Add Personel
      </button>
      <dialog ref={modalRef} className="modal">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="modal-box relative space-y-4"
        >
          <h3 className="font-bold text-lg">Personel Sheet</h3>
          <button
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
