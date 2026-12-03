"use client"


import React from 'react'

type Props = {
    onChange?: (value:number )=> void 
    min: number
    max: number
    value?: number | undefined
    className?: string;
}

const RangeField = ({className, onChange, min, max, value}:Props) => {
  return (
    <fieldset>
        <input type="range" min={min} max={max} value={value} onChange={(e)=>onChange?.(Number(e.target.value))} className={`range ${className}`} />
    </fieldset>
  )
}

export default RangeField;