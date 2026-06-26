import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="px-8 py-6 flex items-center justify-between border-b border-border/50 bg-background/50 backdrop-blur supports-[backdrop-filter]:bg-background/50 fixed top-0 w-full z-50">
        <div className="font-bold text-xl tracking-tight text-primary">TeamWave</div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost">Log in</Button>
          </Link>
          <Link href="/register">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col items-center justify-center pt-24 px-4 text-center max-w-4xl mx-auto w-full">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
          Chat. Meet. Create. <br />
          <span className="text-primary">Together.</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-12 max-w-2xl">
          The all-in-one collaboration platform for serious teams. Stop juggling apps and start doing your best work in one unified space.
        </p>
        <div className="flex gap-4">
          <Link href="/register">
            <Button size="lg" className="h-12 px-8 text-lg">Start for free</Button>
          </Link>
        </div>
        
        <div className="mt-24 w-full rounded-xl border border-border/50 bg-card p-2 shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center text-muted-foreground relative overflow-hidden">
            Product Showcase Placeholder
          </div>
        </div>
      </main>
      
      <footer className="py-8 text-center text-sm text-muted-foreground mt-24 border-t border-border/50">
        &copy; {new Date().getFullYear()} TeamWave. All rights reserved.
      </footer>
    </div>
  );
}
