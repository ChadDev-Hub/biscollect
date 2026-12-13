"use client";
import React,{useEffect} from "react";
import { useOnline } from "@/app/common/components/hooks/online-provider";
import { Loader, CloudUpload, CloudOff } from "lucide-react";
import { useProgress } from '@/app/common/components/hooks/progress';
import { useStackingAlert } from '@/app/common/components/stacking-alert';
import { Alert } from '@/types/alert';



type Props = {
  loading: boolean;
  errorAlert?: Alert;
  successAlert?: Alert;
  handleSync: () => void;
  progress: number;
};

const CloudSync = ({ loading, handleSync, errorAlert, progress }: Props) => {
  const { isOnline } = useOnline();
  const  {appendAlerts}= useStackingAlert()
  const {setShowProgress, setProgress } = useProgress()

  useEffect(()=>{
      const showLoading = () =>{
        if (progress === 0){
          setShowProgress(false)
          setProgress(progress)
        } else {
          setShowProgress(true)
          setProgress(progress)
        }
      };
      showLoading();
  }, [progress, setProgress,setShowProgress])
  useEffect(()=>{
    if(!errorAlert) return; 
    if(errorAlert) appendAlerts(errorAlert)
  }, [errorAlert,appendAlerts])
  return (
      <button
        disabled={loading || !isOnline}
        type="button"
        onClick={handleSync}
        title="Sync to Claude"
        className="btn btn-circle"
      >
        {loading ? (
          <Loader className="animate-spin text-secondary" />
        ) : isOnline ? (
          <CloudUpload className="size-6 text-secondary" />
        ) : (
          <CloudOff className="size-6 text-neutral-content" />
        )}
      </button>
   
  );
};

export default CloudSync;
