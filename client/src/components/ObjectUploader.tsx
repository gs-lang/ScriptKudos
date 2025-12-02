import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import Uppy from "@uppy/core";
import Dashboard from "@uppy/dashboard";
import AwsS3 from "@uppy/aws-s3";
import type { UploadResult } from "@uppy/core";
import { Button } from "@/components/ui/button";

interface ObjectUploaderProps {
  maxNumberOfFiles?: number;
  maxFileSize?: number;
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
}: ObjectUploaderProps & { allowedFileTypes?: string[] }) {
  const [uppy] = useState(() => {
    const instance = new Uppy({
      restrictions: {
        maxNumberOfFiles,
        maxFileSize,
        allowedFileTypes,
      },
      autoProceed: false,
    });

    instance.use(AwsS3, {
      shouldUseMultipart: false,
      getUploadParameters: onGetUploadParameters,
    });

    instance.on("complete", (result) => {
      onComplete?.(result);
    });

    instance.on("error", (error) => {
      console.error("Uppy error:", error);
    });

    instance.on("upload-error", (file, error) => {
      console.error("Upload error for file:", file?.name, error);
    });

    instance.on("restriction-failed", (file, error) => {
      console.error("Restriction failed:", file?.name, error);
    });

    return instance;
  });

  useEffect(() => {
    uppy.use(Dashboard, {
      inline: false,
      trigger: "#uppy-trigger",
      closeAfterFinish: true,
    });

    return () => {
      uppy.cancelAll();
    };
  }, [uppy]);

  return (
    <div>
      <Button id="uppy-trigger" className={buttonClassName} type="button">
        {children}
      </Button>
    </div>
  );
}
