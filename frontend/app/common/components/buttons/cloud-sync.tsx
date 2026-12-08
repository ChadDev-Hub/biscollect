"use client";
import React,{useEffect} from "react";
import { useOnline } from "@/app/common/components/hooks/online-provider";
import { Loader, CloudUpload, CloudOff } from "lucide-react";
import { useAlert } from "@/app/common/components/alert";
import { useProgress } from '@/app/common/components/hooks/progress';

type Props = {
  loading: boolean;
  error?: string;
  handleSync: () => void;
  progress: number;
};

const CloudSync = ({ loading, handleSync, error, progress }: Props) => {
  const { isOnline } = useOnline();
  const {showAlert} = useAlert()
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
    if(error) showAlert(error, "error")
  }, [error,showAlert])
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
