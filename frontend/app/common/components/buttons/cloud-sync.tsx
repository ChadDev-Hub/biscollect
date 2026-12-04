
"use client"
import React from 'react'
import { useOnline } from '@/app/common/components/hooks/online-provider';
import {Loader, CloudUpload, CloudOff} from "lucide-react"
type Props = {
    loading: boolean;
    handleSync: () => void
}

const CloudSync = ({loading, handleSync}:Props) => {
    const {isOnline} = useOnline()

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
  )
}

export default CloudSync