"use client";
import ToolsNavar from "../../common/components/tools-navbar";
import NewConnectionContainer from "./components/new-connection-container";
import ReturnMenu from "@/app/common/components/buttons/return-menu";
import AddEntries from "@/app/common/components/add-entry";
import CloudSync from '@/app/common/components/buttons/cloud-sync'
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { syncNewConnection } from './components/newConnectionSlice';

const NewConnection = () => {
  const  {syncedLoading, syncedProgress,syncedError,syncedCompleted}=useAppSelector((state)=>state.newConnection)
  const dispatch = useAppDispatch()
  const handleSync = () =>{
    dispatch(syncNewConnection())
  }
  console.log("PROGRESS", syncedProgress)
  console.log("Completed", syncedCompleted)
  return (
    <div className="bg-base-300 min-h-screen  flex flex-col items-center">
      <ToolsNavar>
        <div className="flex-1">
          <ReturnMenu />
        </div>
        <CloudSync handleSync={handleSync} loading={syncedLoading!} progress={syncedProgress ?? 0} errorAlert={syncedError!} />
        <AddEntries />
      </ToolsNavar>
      <main className="flex w-full max-w-6xl flex-col justify-center py-10 px-4">
          <NewConnectionContainer  />
      </main>
    </div>
  );
};

export default NewConnection;
