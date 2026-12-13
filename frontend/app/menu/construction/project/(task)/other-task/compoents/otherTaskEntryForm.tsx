"use client";

import React, { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { useSearchParams } from "next/navigation";
import { popUrl } from "@/app/common/slice/navigationSlice";
import { OtherTaskType } from "@/types/construction";
import InputField from "@/app/common/components/form-field-components/input-field";
import { CalendarCheckIcon, NotepadText, MapPin } from "lucide-react";
import ImageField from "@/app/common/components/form-field-components/image-field";
import TextAreaField from "@/app/common/components/form-field-components/text-area-field";
import CoordinatesField from "@/app/common/components/form-field-components/coordinates-field";
import FormButton from "@/app/common/components/buttons/form-button";
import SubmitCompletion from "@/app/common/components/submit-completion";
import { useAppSelector, useAppDispatch } from "@/app/hooks";
import {
  submitOtherTask,
  fetchOtherTaskDetail,
  editOtherTask,
} from "./otherTaskAsyncThunk";
import EditButton from "@/app/common/components/buttons/edit-button";

type Props = {
  viewFullDetail?: boolean;
};
const OtherTask = ({ viewFullDetail }: Props) => {
  const [isEditing, setIsEditing] = useState(true);
  const params = useSearchParams();
  const cuuid = params.get("cuuid");
  const uuid = params.get("uuid");
  const dispatch = useAppDispatch();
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
      task: "Other Task",
    },
  });

  // HANDLE SUBMIT
  const onSubmit: SubmitHandler<OtherTaskType> = (data) => {
    data.uuid = data.uuid ?? crypto.randomUUID();
    if (viewFullDetail) {
      dispatch(editOtherTask(data));
      setIsEditing(false)
    } else {
      dispatch(submitOtherTask(data));
      setIsEditing(true)
    }
  };

  const handleNewEntry = () => {
    reset({
      cuuid : cuuid!}
    );
  };
  const handleClick = () => {
    dispatch(popUrl());
  };

  // EFFECT IF VEIW FULL DETAIL
  useEffect(() => {
    if (!viewFullDetail) return;
    const fetch_reset_form = async () => {
      const result = await dispatch(fetchOtherTaskDetail(uuid!)).unwrap();
      reset(result);
      setIsEditing(false);
    };
    fetch_reset_form();
  }, [viewFullDetail, uuid, dispatch, reset]);
  const returningPath = useAppSelector((state) =>
    state.navigation.history.at(-1),
  );
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col p-4 gap-4 bg-base-200 relative card w-full max-w-lg shadow-md"
    >
      <h1>OTHER TASK</h1>
      {viewFullDetail && (
        <EditButton is_editing={isEditing} setIsEditing={setIsEditing} />
      )}

      {isSubmitSuccessful && !viewFullDetail ? (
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
            isDisabled={!isEditing}
            Icon={CalendarCheckIcon}
            inputType="date"
            error={errors?.date?.message}
          />
          <TextAreaField
            register={register}
            name="description"
            isDisabled={!isEditing}
            label="Description"
            required
            Icon={NotepadText}
            error={errors?.description?.message}
          />
          <CoordinatesField
            is_disabled={!isEditing}
            Icon={MapPin}
            register={register}
            control={control}
            setValue={setValue}
            latitudeError={errors.latitude?.message}
          />
          <ImageField
            is_disabled={!isEditing}
            control={control}
            error={errors.image?.message}
          />

          <FormButton isDisable={!isEditing}  isValid={isValid} />
        </>
      )}
    </form>
  );
};

export default OtherTask;
