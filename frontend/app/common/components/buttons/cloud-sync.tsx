"use client";
import React, { useEffect } from "react";
import { useOnline } from "@/app/common/components/hooks/online-provider";
import { Loader, CloudUpload, CloudOff } from "lucide-react";
import { useProgress } from "@/app/common/components/hooks/progress";
import { useStackingAlert } from "@/app/common/components/stacking-alert";
import { Alert } from "@/types/alert";

type Props = {
  loading: boolean;
  errorAlert?: Alert;
  successAlert?: Alert;
  handleSync: () => void;
  progress: number;
};

const CloudSync = ({ loading, handleSync, errorAlert, progress }: Props) => {
  const { isOnline } = useOnline();
  const { appendAlerts } = useStackingAlert();
  const { setShowProgress, setProgress } = useProgress();

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>
    const showLoading = () => {
      if (loading) {
        setShowProgress(true);
        setProgress(progress);
      } else {
        timeout = setTimeout(() => {
          setShowProgress(false);
          setProgress(0);
        }, 1000);
      }
    };
    showLoading();
    return ()=>{
      clearTimeout(timeout);
    }
  }, [progress, loading, setProgress, setShowProgress]);
  useEffect(() => {
    if (!errorAlert) return;
    if (errorAlert) appendAlerts(errorAlert);
  }, [errorAlert, appendAlerts]);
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
