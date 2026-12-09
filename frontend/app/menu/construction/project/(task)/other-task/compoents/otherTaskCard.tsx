

"use client"
import React from 'react'
import {OtherTaskType} from "@/types/construction"

type Props = {
  data: OtherTaskType
}
const OtherTaskCard = ({data}:Props) => {
  return (
    <div className="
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
      active:border-primary">
      <div className="h-1.5 w-full bg-linear-to-r from-primary mb-3 to-secondary rounded-t-2xl" />
      <div className="card-body p-0">
        <p className="text-xs italic text-base-content">{data.description}</p>
      </div>
    </div>
  )
}

export default OtherTaskCard;