"use client";

import React from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import {  popUrl } from '@/app/common/slice/navigationSlice';
import { OtherTaskType } from "@/types/construction";
import InputField from "@/app/common/components/form-field-components/input-field";
import { CalendarCheckIcon, NotepadText, MapPin } from "lucide-react";
import ImageField from "@/app/common/components/form-field-components/image-field";
import TextAreaField from "@/app/common/components/form-field-components/text-area-field";
import CoordinatesField from "@/app/common/components/form-field-components/coordinates-field";
import FormButton from "@/app/common/components/buttons/form-button";
import SubmitCompletion from "@/app/common/components/submit-completion";
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { submitOtherTask } from './otherTaskAsyncThunk';

const OtherTask = () => {
  const params = useSearchParams();
  const cuuid = params.get("cuuid");
const dispatch = useAppDispatch()

  const {
    reset,
    register,
    handleSubmit,
    control,
    setValue,
    formState: { isValid, errors, isSubmitSuccessful },
  } = useForm<OtherTaskType>({
    defaultValues: {
      cuuid: cuuid!,
      task: "Other Task"
    },
  });

  // HANDLE SUBMIT
  const onSubmit: SubmitHandler<OtherTaskType> = (data) => {
    data.uuid = data.uuid ?? crypto.randomUUID();
    dispatch(submitOtherTask(data))

  };

  const handleNewEntry = () => {
    reset();
  };
  const handleClick = () => {
    dispatch(popUrl())
  }
  const returningPath = useAppSelector((state)=>state.navigation.history.at(-1))
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col p-4 gap-4 bg-base-200 card w-full max-w-lg shadow-md"
    >
      <h1>OTHER TASK</h1>
      {isSubmitSuccessful ? (
        <SubmitCompletion
        returnPath={returningPath ?? "/menu"}
        onClick={handleClick}
         onNewEntry={handleNewEntry} 
         />
      ) : (
        <>
          <InputField
            register={register}
            name="date"
            label="Date"
            required
            Icon={CalendarCheckIcon}
            inputType="date"
            error={errors?.date?.message}
          />
          <TextAreaField
            register={register}
            name="description"
            label="Description"
            required
            Icon={NotepadText}
            error={errors?.description?.message}
          />
          <CoordinatesField
            Icon={MapPin}
            register={register}
            control={control}
            setValue={setValue}
            latitudeError={errors.latitude?.message}
          />
          <ImageField control={control} error={errors.image?.message} />

          <FormButton isValid={isValid} />
        </>
      )}
    </form>
  );
};

export default OtherTask;
