"use client";

import ReturnMenu from "@/app/common/components/buttons/return-menu";
import ToolsNavar from "@/app/common/components/tools-navbar";
import ProjectForm from "@/app/menu/construction/components/project-form";
import AddProject from "@/app/common/components/buttons/add-project";
import ConstructionContainer from "./components/constuction-project-containter";
import CloudSync from '@/app/common/components/buttons/cloud-sync';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { syncAllConstruction } from './components/constructionSync-Slice';
const Construction = () => {
  const {syncedLoading,syncedProgress,syncedComplete,syncedTotal, syncedError} = useAppSelector((state)=>state.syncConstruction)
  const dispatch = useAppDispatch();
  const handleSync = () => {
    dispatch(syncAllConstruction());
  }
  console.log("syncedProgress", syncedProgress)
  console.log("syncedComplete", syncedComplete)
  console.log("syncedTotal", syncedTotal)
  console.log("error", syncedError)
  return (
    <>
     <ToolsNavar>
        <div className="flex-1">
          <ReturnMenu/>
        </div>
        <CloudSync progress={syncedProgress} error={syncedError} loading={syncedLoading} handleSync={handleSync} />
        <AddProject>
          <ProjectForm />
        </AddProject>
      </ToolsNavar>
      <main className="flex flex-1 w-full max-w-7xl flex-col items-center justify-between py-15 px-4">
        <ConstructionContainer />
      </main>
    
    </>
     
    
  );
};

export default Construction;
