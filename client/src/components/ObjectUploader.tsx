import { useState, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import Uppy from "@uppy/core";
import Dashboard from "@uppy/dashboard";
import AwsS3 from "@uppy/aws-s3";
import type { UploadResult } from "@uppy/core";
import { Button } from "@/components/ui/button";

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
  allowedFileTypes?: string[];
  onGetUploadParameters: () => Promise<{
    method: "PUT";
    url: string;
  }>;
  onComplete?: (
    result: UploadResult<Record<string, unknown>, Record<string, unknown>>
  ) => void;
  buttonClassName?: string;
  children: ReactNode;
}

export function ObjectUploader({
  maxNumberOfFiles = 1,
  maxFileSize = 10485760,
  allowedFileTypes = [".pdf", ".txt", ".fdx", "application/pdf", "text/plain"],
  onGetUploadParameters,
  onComplete,
  buttonClassName,
  children,
}: ObjectUploaderProps) {
  const uppyRef = useRef<Uppy | null>(null);
  const dashboardRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const uppy = new Uppy({
      restrictions: {
        maxNumberOfFiles,
        maxFileSize,
        allowedFileTypes,
      },
      autoProceed: false,
    });

    uppy.use(AwsS3, {
      shouldUseMultipart: false,
      getUploadParameters: onGetUploadParameters,
    });

    uppy.on("complete", (result) => {
      onComplete?.(result);
    });

    uppy.on("error", (error) => {
      console.error("Uppy error:", error);
    });

    uppy.on("upload-error", (file, error) => {
      console.error("Upload error for file:", file?.name, error);
    });

    uppy.on("restriction-failed", (file, error) => {
      console.error("Restriction failed:", file?.name, error);
    });

    dashboardRef.current = uppy.use(Dashboard, {
      inline: false,
      closeAfterFinish: true,
      proudlyDisplayPoweredByUppy: false,
    });

    uppyRef.current = uppy;
    setIsReady(true);

    return () => {
      uppy.cancelAll();
    };
  }, []);

  const openDashboard = () => {
    if (uppyRef.current) {
      const dashboard = uppyRef.current.getPlugin('Dashboard');
      if (dashboard) {
        (dashboard as any).openModal();
      }
    }
  };

  return (
    <div>
      <Button 
        onClick={openDashboard} 
        className={buttonClassName} 
        type="button"
        disabled={!isReady}
      >
        {children}
      </Button>
    </div>
  );
}
