import { useEffect, useRef } from 'react';

export default function VideoThumbCanvas({ videoEl, width = 96, height = 116 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const drawFallback = () => {
      ctx.fillStyle = '#1b0e30';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#ffd27d';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▶', width / 2, height / 2 + 5);
    };

    const drawFrame = () => {
      if (videoEl && videoEl.readyState >= 2) {
        ctx.drawImage(videoEl, 0, 0, width, height);
      }
    };

    drawFallback();
    if (!videoEl) return;
    drawFrame();
    videoEl.addEventListener('loadeddata', drawFrame);
    videoEl.addEventListener('seeked', drawFrame);

    return () => {
      videoEl.removeEventListener('loadeddata', drawFrame);
      videoEl.removeEventListener('seeked', drawFrame);
    };
  }, [videoEl, width, height]);

  return <canvas ref={canvasRef} width={width} height={height} />;
}
