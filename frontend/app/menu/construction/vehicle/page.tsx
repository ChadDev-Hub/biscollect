
"use client";
import ReturnMenu from '@/app/common/components/buttons/return-menu';
import ToolsNavar from "@/app/common/components/tools-navbar";
import AddVehicle from './components/addVehicle';
import { Suspense } from 'react';
import VehicleReportTable from './components/vehicleReportTable';
import Loading from "@/app/common/components/loading";

function Page() {
  return (
    <>
      <ToolsNavar className="flex justify-between w-full p-4 bg-base-200">
        <ReturnMenu />
        <Suspense fallback={<Loading />}>
          <AddVehicle/>
        </Suspense>
        
      </ToolsNavar>
        <main className="flex flex-1 flex-col max-w-6xl p-4 gap-2 w-full justify-start items-center">
          <Suspense fallback={<Loading />}>
            <VehicleReportTable />
          </Suspense>
        </main>
    </>
  )
}

export default Page