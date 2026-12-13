"use client";
import { UseFormRegister, FieldPath, FieldValues } from "react-hook-form";
import { LucideIcon } from "lucide-react";
type Props<T extends FieldValues> = {
  name: FieldPath<T>;
  register: UseFormRegister<T>;
  label?: string;
  required?: boolean;
  error?: string;
  isDisabled?: boolean;
  Icon?: LucideIcon;
};

const TextAreaField = <T extends FieldValues>({
  name,
  register,
  label,
  required,
  error,
  isDisabled,
  Icon,
}: Props<T>) => {
  return (
    <fieldset className="w-full space-y-2 flex flex-col">
      <label className="fieldset-label font-bold text-md">
        <span className="">{label}</span>
        {required && <span className="text-red-500">*</span>}
      </label>
      <label className={`textarea w-full ${isDisabled && "ring ring-gray-500"}`}>
        {Icon && (
          <div className="bg-base-200 p-2 rounded-full w-fit ">
            <Icon className="text-primary size-4" />
          </div>
        )}
        <textarea
          disabled={isDisabled}
          placeholder={label}
          className="textarea w-full"
          {...register(name, {
            required: {
              value: required ?? false,
              message: `${label} is required`,
            },
          })}
        ></textarea>
      </label>

      {error && <span className="text-red-500 text-xs italic">{error}</span>}
    </fieldset>
  );
};

export default TextAreaField;
