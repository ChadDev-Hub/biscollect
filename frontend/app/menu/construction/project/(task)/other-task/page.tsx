"use client"

import React from 'react'
import { Suspense } from 'react';
import OtherTask from './compoents/otherTaskEntryForm';



const Page = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>

        <OtherTask/>
    </Suspense>
  )
}

export default Page