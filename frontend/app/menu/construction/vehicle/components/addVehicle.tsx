"use client";
import React, { useRef, useEffect } from "react";
import {
  X,
  TruckElectric,
  LineDotLeftHorizontal,
  LineDotRightHorizontal,
  Pencil,
} from "lucide-react";
import InputField from "@/app/common/components/form-field-components/input-field";
import { useForm, SubmitHandler } from "react-hook-form";
import { useAppDispatch } from "@/app/hooks";
import { VehicleReport } from "@/types/construction";
import { useSearchParams } from "next/navigation";
import { addVehicleReport, editVehicleReport } from "./vehicleSlice";
import { useAlert } from "@/app/common/components/alert";

type Props = {
  isEditing?: boolean;
  defaultValues?: VehicleReport;
};

const AddVehicle = ({ isEditing, defaultValues }: Props) => {
  const params = useSearchParams();
  const cuuid = params.get("cuuid") || "";
  const { showAlert } = useAlert();
  // DEPENDENCIES
  const modalRef = useRef<HTMLDialogElement>(null);
  const dispatch = useAppDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitSuccessful },
    reset,
  } = useForm<VehicleReport>({
    defaultValues: {
      cuuid: cuuid,
    },
  });

  // FUNCTIONS
  const handleOpenModal = () => {
    if (!modalRef.current) return;
    modalRef.current.showModal();
  };
  const handleCloseModal = () => {
    if (!modalRef.current) return;
    modalRef.current.close();
  };

  const onSubmit: SubmitHandler<VehicleReport> = async (data) => {
    const validatedData: VehicleReport = {
      ...data,
      uuid: isEditing ? data.uuid : crypto.randomUUID(),
      is_deleted: false,
      is_synced: false,
      total_mileage: data.mileage_end - data.mileage_start,
    };
    if (!isEditing) {
      await dispatch(addVehicleReport(validatedData)).unwrap();
    } else {
      console.log("Validated Data", validatedData)
      await dispatch(editVehicleReport(validatedData)).unwrap();
    }
  };

  //   RESET FORM WITH DEFAULT VALUES
  useEffect(() => {
    if (isEditing) reset(defaultValues);
  }, [isEditing, defaultValues, reset]);

  // CLOSE MODAL EFFECT
  useEffect(() => {
    if (isSubmitSuccessful) {
      handleCloseModal();
      if (isEditing) {
        showAlert("Vehicle Report Updated Successfully", "success");
      } else {
        showAlert("Vehicle Report Added Successfully", "success");
      }
      reset();
    }
  }, [isSubmitSuccessful, showAlert, reset, isEditing]);

  return (
    <>
      <button
        onClick={handleOpenModal}
        className={`btn btn-success ${isEditing && "btn-circle btn-xs p-1 hover:ring active:ring"}`}
      >
        {isEditing ? <Pencil className="size-4" /> : "Add VehicleReport"}
      </button>

      <dialog ref={modalRef} className="modal">
        <form
          
          draggable
          onSubmit={handleSubmit(onSubmit)}
          className="modal-box space-y-4 relative"
        >
          {/* CLOSE MODAL */}
          <button
            type="button"
            onClick={handleCloseModal}
            className="btn btn-sm btn-circle absolute right-2 top-2"
          >
            <X />
          </button>
          <h3 className="modal-title">
            {isEditing ? "Edit VehicleReport" : "Add VehicleReport"}
          </h3>

          {/* VEHICLE NAME */}
          <InputField
            Icon={TruckElectric}
            register={register}
            name="vehicle_name"
            label="Vehicle Name"
            required
            error={errors.vehicle_name?.message}
          />

          {/* MILEAGE START */}
          <InputField
            register={register}
            Icon={LineDotLeftHorizontal}
            name="mileage_start"
            label="Mileage Start"
            inputType="number"
            error={errors.mileage_start?.message}
            required
            valueAsNumber
          />
          {/* MILLEAGE END */}
          <InputField
            register={register}
            Icon={LineDotRightHorizontal}
            name="mileage_end"
            label="Mileage End"
            inputType="number"
            error={errors.mileage_end?.message}
            required
            valueAsNumber
          />

          {/* SYNC INDICATION */}

          {/* SUBMIT BUTTON */}
          <button className="btn btn-primary btn-sm w-full">Submit</button>
        </form>
      </dialog>
    </>
  );
};

export default AddVehicle;
