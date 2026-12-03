"use client"

import { Cloud, CloudCheck, CloudAlert } from 'lucide-react';

type  Props = {
  isSyncing?: boolean;
}

const SyncIndicator= ({ isSyncing }:Props ) => {
  return (
    <span data-tip={isSyncing ? "Synced": "Not Sync"} className={`flex w-fit hover:ring active:ring items-center tooltip tooltip-left rounded-full p-1 ${isSyncing ? "bg-success/20" : "bg-warning/20"}`}>
      {isSyncing ? (
        <Cloud className="w-4 h-4 text-success" strokeWidth={2} />
      ) : (
        <CloudAlert className="w-4 h-4 text-warning" strokeWidth={2} />
      )}
    </span>
  );
};

export default SyncIndicator;
