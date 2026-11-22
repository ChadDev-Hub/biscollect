"use client"


import React from 'react'

type Props = {
    min: number
    max: number
    value: number
    className?: string;
}

const RangeField = ({className}:Props) => {
  return (
    <fieldset>
        <input type="range" className={`range ${className}`} />
    </fieldset>
  )
}

export default RangeField