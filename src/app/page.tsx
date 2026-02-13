import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="inline-flex items-center px-3 py-1 text-sm font-medium rounded-full bg-white/5 border border-white/10 text-primary mb-4">
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          SDG 4 & 8 Aligned
        </div>

        <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight animate-slide-right animate-float">
          <span className="gradient-text animate-gradient-text">SKILL</span> Engine
        </h1>

        <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto font-light">
          Bridge the "Degree Factory" syndrome. Analyze live market trends and align your curriculum with real-world industry demands.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-8">
          <a href="/analyzer" className="px-8 py-4 rounded-full bg-white text-black font-bold hover:bg-gray-200 transition-all transform hover:scale-105 glow-shadow">
            Start Gap Analysis
          </a>
          <a href="/trends" className="px-8 py-4 rounded-full bg-white/5 border border-white/10 font-bold hover:bg-white/10 transition-all text-white">
            View Job Trends
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 text-left">
          <Link href="/intelligence" className="glass-card p-8 space-y-4 hover:border-primary/50 transition-colors block text-left">
            <div className="h-12 w-12 rounded-lg bg-primary/20 flex items-center justify-center text-primary text-2xl">🔍</div>
            <h3 className="text-xl font-bold">Live Scraping</h3>
            <p className="text-gray-400 text-sm">Real-time job market analysis from LinkedIn, Naukri, and more.</p>
          </Link>
          <Link href="/evolution" className="glass-card p-8 space-y-4 hover:border-secondary/50 transition-colors block text-left">
            <div className="h-12 w-12 rounded-lg bg-secondary/20 flex items-center justify-center text-secondary text-2xl">📊</div>
            <h3 className="text-xl font-bold">Industry Evolutions</h3>
            <p className="text-gray-400 text-sm">Visualize the growth of tech skills from Web 1.0 to Quantum AI.</p>
          </Link>
          <Link href="/learning" className="glass-card p-8 space-y-4 hover:border-accent/50 transition-colors block text-left">
            <div className="h-12 w-12 rounded-lg bg-accent/20 flex items-center justify-center text-accent text-2xl">🛣️</div>
            <h3 className="text-xl font-bold">Bridge Roadmaps</h3>
            <p className="text-gray-400 text-sm">Find curated free courses and documentation to bridge your skill gaps.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
