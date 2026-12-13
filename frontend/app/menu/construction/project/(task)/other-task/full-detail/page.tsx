"use client"



import React, {Suspense} from 'react'
import OtherTask from '../compoents/otherTaskEntryForm';



const page = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
    <OtherTask viewFullDetail={true} /> 


    </Suspense>
  )
}

export default page