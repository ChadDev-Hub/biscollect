"use client"
import React,{useRef, useEffect} from 'react'
import { X, TruckElectric, LineDotLeftHorizontal,LineDotRightHorizontal} from "lucide-react"
import InputField from '@/app/common/components/form-field-components/input-field';
import {useForm, SubmitHandler, Control} from "react-hook-form"
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { VehicleReport } from '@/types/construction';
import { useSearchParams } from 'next/navigation';
import { addVehicleReport } from './vehicleSlice'
const AddVehicle = () => {
    const params = useSearchParams()
    const cuuid = params.get('cuuid') || ''

    // DEPENDENCIES
    const modalRef = useRef<HTMLDialogElement>(null)
    const dispatch = useAppDispatch()
    const {register, handleSubmit, formState:{errors, isSubmitSuccessful}, reset} = useForm<VehicleReport>({
        defaultValues:{
            cuuid: cuuid,
        }
    })


    // FUNCTIONS
    const handleOpenModal = () => {
        if(!modalRef.current) return;
        modalRef.current.showModal()
    }
    const handleCloseModal = () => {
        if(!modalRef.current) return;
        modalRef.current.close();
    }

    const onSubmit:SubmitHandler<VehicleReport> = (data)=>{
        const validatedData:VehicleReport = {
            ...data,
            total_mileage:  data.mileage_end - data.mileage_start
    };
    dispatch(addVehicleReport(validatedData))
    }


    // CLOSE MODAL EFFECT
    useEffect(() => {
        if (isSubmitSuccessful) {
            reset();
            handleCloseModal();
        }
        }, [isSubmitSuccessful, reset])

  return (
    <>
        <button onClick={handleOpenModal} className="btn">Add VehicleReport</button>

        <dialog ref={modalRef} className="modal">
            <form onSubmit={handleSubmit(onSubmit)} className="modal-box space-y-4 relative">
                {/* CLOSE MODAL */}
                <button onClick={handleCloseModal} className="btn btn-sm btn-circle absolute right-2 top-2"><X/></button>
                <h3 className="modal-title">Add Vehicle Report</h3>
                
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
                
                {/* SUBMIT BUTTON */}
                <button className="btn btn-primary btn-sm w-full">
                    Submit Vehicle Report
                </button>
            </form>
        </dialog>
    </>
  )
}

export default AddVehicle