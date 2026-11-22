
"use client"

import ReturnMenu from '@/app/common/components/buttons/return-menu';
import ToolsNavar from "@/app/common/components/tools-navbar";
import PersonelForm from "./components/personel-form";
import { Suspense } from 'react';
import ManPowerStatusContainer from './components/manPowerStatusContainer';

function PersonelPage() {
  return (
    <>
    <ToolsNavar className="flex justify-between p-4 bg-base-200 w-full">
    
        <ReturnMenu />
        <Suspense fallback={<div>loading</div>}>
           <PersonelForm />
        </Suspense>
       
      
        
    </ToolsNavar>
        <main className="flex flex-1 flex-col max-w-6xl p-4 gap-2 w-full justify-center">
          <Suspense fallback={<div>loading</div>}>
            <ManPowerStatusContainer/>
          </Suspense>
        </main>
    </>
    
  )
}

export default PersonelPage