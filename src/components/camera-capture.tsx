"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Camera, RotateCcw, Upload, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onCapture: (dataUrl: string) => void;
  captured: string | null;
  onRetake: () => void;
}

export function CameraCapture({ onCapture, captured, onRetake }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [starting, setStarting] = useState(false);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  // Attach stream to video element AFTER it has been rendered into the DOM
  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
      setStarting(false);
    }
  }, [cameraActive]);

  async function startCamera() {
    setStarting(true);
    setCameraError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      streamRef.current = stream;
      // Set active FIRST so the <video> element renders, then useEffect attaches the stream
      setCameraActive(true);
    } catch {
      setCameraError(true);
      setStarting(false);
    }
  }

  function capture() {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    // Draw mirrored (un-flip for the saved image)
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, 0, 0);
    }
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    stopCamera();
    onCapture(dataUrl);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onCapture(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  // Captured — show preview
  if (captured) {
    return (
      <div className="space-y-3">
        <div className="relative rounded-xl overflow-hidden border border-gray-200 bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={captured} alt="Selfie" className="w-full h-64 object-cover object-top" />
          <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1 shadow">
            <CheckCircle className="h-4 w-4 text-white" />
          </div>
        </div>
        <Button type="button" variant="outline" size="sm" className="w-full"
          onClick={() => { onRetake(); stopCamera(); }}>
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
          Retake photo
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <canvas ref={canvasRef} className="hidden" />

      {/* Video element always in DOM when cameraActive so ref is populated before useEffect */}
      <div className={cameraActive ? "block" : "hidden"}>
        <div className="relative rounded-xl overflow-hidden bg-black border border-gray-200">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-64 object-cover scale-x-[-1]"
          />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-40 h-52 rounded-full border-2 border-white/50 border-dashed" />
          </div>
        </div>
        <div className="space-y-2 mt-3">
          <Button
            type="button"
            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
            onClick={capture}
          >
            <Camera className="h-4 w-4 mr-2" />
            Take Photo
          </Button>
          <Button type="button" variant="ghost" size="sm" className="w-full text-gray-500" onClick={stopCamera}>
            Cancel
          </Button>
        </div>
      </div>

      {/* Idle / error state */}
      {!cameraActive && (
        <>
          {cameraError && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
              Camera not available or permission denied — please upload a photo instead.
            </div>
          )}

          <button
            type="button"
            onClick={startCamera}
            disabled={starting}
            className="w-full border-2 border-dashed border-violet-300 rounded-xl p-10 flex flex-col items-center gap-3 hover:border-violet-500 hover:bg-violet-50 transition-colors disabled:opacity-60"
          >
            <Camera className="h-10 w-10 text-violet-400" />
            <div className="text-center">
              <p className="font-medium text-sm text-violet-700">
                {starting ? "Starting camera…" : "Open Camera"}
              </p>
              <p className="text-xs mt-0.5 text-gray-400">Uses your front-facing camera</p>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
          <Button type="button" variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" />
            Upload a photo instead
          </Button>
        </>
      )}
    </div>
  );
}
