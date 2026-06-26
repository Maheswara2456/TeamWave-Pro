import { AppLayout } from "@/components/layout/AppLayout";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PenTool, Eraser, Download } from "lucide-react";

export default function Whiteboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Set proper dimensions based on container
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    
    // Fill with background color initially to avoid transparent exports
    ctx.fillStyle = "#09090b"; // match dark background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const endDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx) ctx.beginPath(); // Reset path so it doesn't connect
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Get correct coordinates considering scale/offset
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineWidth = tool === "eraser" ? 20 : 3;
    ctx.strokeStyle = tool === "eraser" ? "#09090b" : "#ffffff";

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.beginPath();
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Whiteboard</h1>
            <p className="text-muted-foreground mt-1">Brainstorm together in real-time.</p>
          </div>
          <div className="flex gap-2 bg-card p-1 rounded-lg border border-border/50">
            <Button 
              variant={tool === "pen" ? "secondary" : "ghost"} 
              size="icon" 
              onClick={() => setTool("pen")}
            >
              <PenTool className="h-4 w-4" />
            </Button>
            <Button 
              variant={tool === "eraser" ? "secondary" : "ghost"} 
              size="icon"
              onClick={() => setTool("eraser")}
            >
              <Eraser className="h-4 w-4" />
            </Button>
            <div className="w-px h-8 bg-border mx-1 my-auto" />
            <Button variant="ghost" onClick={clearCanvas}>Clear</Button>
          </div>
        </div>
        
        <div className="flex-1 bg-zinc-950 rounded-xl border border-border/50 overflow-hidden relative shadow-inner cursor-crosshair">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full touch-none"
            onMouseDown={startDrawing}
            onMouseUp={endDrawing}
            onMouseMove={draw}
            onMouseLeave={endDrawing}
            onTouchStart={startDrawing}
            onTouchEnd={endDrawing}
            onTouchMove={draw}
          />
        </div>
      </div>
    </AppLayout>
  );
}
