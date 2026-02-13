"use client";

import { useState } from "react";

type InputMode = "manual" | "upload";

interface ExtractedData {
    skills: string[];
    education: string;
    experience: string;
    githubUrl: string;
    portfolioUrl: string;
    name: string;
    summary: string;
}

export default function Analyzer() {
    // Input mode state
    const [inputMode, setInputMode] = useState<InputMode>("manual");

    // Manual input states
    const [syllabus, setSyllabus] = useState("");
    const [github, setGithub] = useState("");

    // Upload states
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
    const [uploadError, setUploadError] = useState("");

    // Common states
    const [role, setRole] = useState("Full Stack Developer");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setUploadError("");
            setExtractedData(null);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files[0];
        if (file) {
            setSelectedFile(file);
            setUploadError("");
            setExtractedData(null);
        }
    };

    const handleUploadResume = async () => {
        if (!selectedFile) return;

        setIsUploading(true);
        setUploadError("");
        setExtractedData(null);

        try {
            const formData = new FormData();
            formData.append("resume", selectedFile);

            const response = await fetch("/api/parse-resume", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!data.success) {
                setUploadError(data.error || "Failed to parse resume");
                return;
            }

            setExtractedData(data.data);
        } catch (error: any) {
            setUploadError(error.message || "Failed to upload resume");
        } finally {
            setIsUploading(false);
        }
    };

    const handleAnalyze = async () => {
        // Prepare data based on input mode
        let analysisData: any = { role };

        if (inputMode === "manual") {
            if (!syllabus && !github) {
                alert("Please fill in at least one field (syllabus or GitHub)");
                return;
            }
            analysisData.syllabus = syllabus;
            analysisData.github = github;
        } else {
            // Upload mode
            if (!extractedData) {
                alert("Please upload and process a resume first");
                return;
            }
            // Format extracted data for analysis
            analysisData.syllabus = `
Education: ${extractedData.education}

Skills: ${extractedData.skills.join(", ")}

Experience: ${extractedData.experience}
            `.trim();
            analysisData.github = extractedData.githubUrl || extractedData.portfolioUrl || "";
        }

        setIsAnalyzing(true);
        setResult(null);

        try {
            // 1. Scrape Market Trends
            const scrapeRes = await fetch("/api/scrape", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ role }),
            });
            const scrapeData = await scrapeRes.json();

            if (!scrapeData.success) throw new Error("Scraping failed");

            // 2. Perform Gap Analysis
            const analyzeRes = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...analysisData,
                    marketTrends: scrapeData.marketTrends
                }),
            });
            const analyzeData = await analyzeRes.json();

            if (!analyzeData.success) throw new Error("Analysis failed");

            setResult(analyzeData.analysis);
        } catch (error) {
            console.error(error);
            alert("Something went wrong during analysis. Please try again.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const resetUpload = () => {
        setSelectedFile(null);
        setExtractedData(null);
        setUploadError("");
    };

    return (
        <main className="min-h-screen p-8 md:p-24 flex flex-col items-center">
            <div className="w-full max-w-4xl space-y-12">
                <header className="text-center space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold gradient-text">Gap Analyzer</h1>
                    <p className="text-gray-400">Upload your resume or enter details manually to see your personalized roadmap.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="glass-card p-8 space-y-6">
                        {/* Mode Toggle */}
                        <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
                            <button
                                onClick={() => setInputMode("manual")}
                                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${inputMode === "manual"
                                    ? "bg-primary text-white"
                                    : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                📝 Manual Entry
                            </button>
                            <button
                                onClick={() => setInputMode("upload")}
                                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${inputMode === "upload"
                                    ? "bg-primary text-white"
                                    : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                📄 Upload Resume
                            </button>
                        </div>

                        {/* Target Role (Common) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Target Role</label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary outline-none transition-all"
                            >
                                <option>Full Stack Developer</option>
                                <option>ML Developer</option>
                                <option>Data Scientist</option>
                                <option>DevOps Engineer</option>
                            </select>
                        </div>

                        {/* Manual Entry Mode */}
                        {inputMode === "manual" && (
                            <>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Paste Syllabus (Text)</label>
                                    <textarea
                                        value={syllabus}
                                        onChange={(e) => setSyllabus(e.target.value)}
                                        placeholder="Paste your course syllabus here..."
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 h-32 focus:ring-2 focus:ring-primary outline-none transition-all resize-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">GitHub Username</label>
                                    <input
                                        type="text"
                                        value={github}
                                        onChange={(e) => setGithub(e.target.value)}
                                        placeholder="e.g. janesmith"
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary outline-none transition-all"
                                    />
                                </div>

                                <button
                                    onClick={handleAnalyze}
                                    disabled={isAnalyzing}
                                    className="w-full py-4 rounded-xl bg-primary text-white font-bold hover:bg-primary/80 transition-all disabled:opacity-50 glow-shadow"
                                >
                                    {isAnalyzing ? "Analyzing Market Trends..." : "Run Analysis"}
                                </button>
                            </>
                        )}

                        {/* Upload Mode */}
                        {inputMode === "upload" && (
                            <>
                                {!extractedData ? (
                                    <>
                                        <div
                                            onDragOver={handleDragOver}
                                            onDrop={handleDrop}
                                            className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center space-y-4 hover:border-primary/50 transition-all"
                                        >
                                            <div className="text-5xl opacity-50">📄</div>
                                            <div>
                                                <p className="text-sm font-medium mb-2">
                                                    Drag & drop your resume here, or
                                                </p>
                                                <label className="inline-block px-6 py-2 bg-white/10 rounded-lg font-medium cursor-pointer hover:bg-white/20 transition-all">
                                                    Browse Files
                                                    <input
                                                        type="file"
                                                        accept=".pdf,.docx,.txt"
                                                        onChange={handleFileChange}
                                                        className="hidden"
                                                    />
                                                </label>
                                            </div>
                                            <p className="text-xs text-gray-500">Supports PDF, DOCX and TXT (Max 5MB)</p>
                                        </div>

                                        {selectedFile && (
                                            <div className="p-4 bg-white/5 rounded-xl space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-2xl">📎</span>
                                                        <div>
                                                            <p className="text-sm font-medium">{selectedFile.name}</p>
                                                            <p className="text-xs text-gray-500">
                                                                {(selectedFile.size / 1024).toFixed(1)} KB
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={resetUpload}
                                                        className="text-red-400 hover:text-red-300 text-xl"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={handleUploadResume}
                                                    disabled={isUploading}
                                                    className="w-full py-3 rounded-lg bg-primary/20 border border-primary/30 text-primary font-bold hover:bg-primary/30 transition-all disabled:opacity-50"
                                                >
                                                    {isUploading ? "Extracting Skills..." : "Process Resume"}
                                                </button>
                                            </div>
                                        )}

                                        {uploadError && (
                                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                                <p className="text-sm text-red-400">{uploadError}</p>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-3">
                                            <div className="flex items-center justify-between">
                                                <h3 className="font-bold text-emerald-400">✓ Resume Processed</h3>
                                                <button
                                                    onClick={resetUpload}
                                                    className="text-xs text-gray-400 hover:text-white"
                                                >
                                                    Upload Different
                                                </button>
                                            </div>

                                            {extractedData.name && (
                                                <p className="text-sm">
                                                    <span className="text-gray-400">Name:</span>{" "}
                                                    <span className="font-medium">{extractedData.name}</span>
                                                </p>
                                            )}

                                            <div>
                                                <p className="text-xs text-gray-400 mb-2">Extracted Skills:</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {extractedData.skills.slice(0, 8).map((skill) => (
                                                        <span
                                                            key={skill}
                                                            className="px-2 py-1 rounded-md bg-primary/10 border border-primary/20 text-primary text-xs font-medium"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))}
                                                    {extractedData.skills.length > 8 && (
                                                        <span className="px-2 py-1 text-xs text-gray-400">
                                                            +{extractedData.skills.length - 8} more
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleAnalyze}
                                            disabled={isAnalyzing}
                                            className="w-full py-4 rounded-xl bg-primary text-white font-bold hover:bg-primary/80 transition-all disabled:opacity-50 glow-shadow"
                                        >
                                            {isAnalyzing ? "Analyzing Market Trends..." : "Run Analysis"}
                                        </button>
                                    </>
                                )}
                            </>
                        )}
                    </div>

                    <div className="glass-card p-8 min-h-[400px] flex flex-col justify-center items-center">
                        {!result && !isAnalyzing && (
                            <div className="text-center space-y-4">
                                <div className="text-6xl opacity-20">📊</div>
                                <p className="text-gray-500">Your results will appear here after analysis.</p>
                            </div>
                        )}

                        {isAnalyzing && (
                            <div className="text-center space-y-6">
                                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                                <p className="text-primary font-medium animate-pulse">Analyzing market trends and gaps...</p>
                            </div>
                        )}

                        {result && (
                            <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-2xl font-bold">Analysis Output</h3>
                                    <div className="px-4 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-sm font-bold">
                                        Score: {result.employabilityScore}%
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-sm font-medium text-gray-400">Missing Micro-skills:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {result.gaps.map((gap: string) => (
                                            <span key={gap} className="px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold">
                                                {gap}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <p className="text-sm font-medium text-gray-400">Bridge Roadmap:</p>
                                    <div className="space-y-3">
                                        {result.roadmap.map((item: any) => (
                                            <div key={item.skill} className="p-4 rounded-xl bg-white/5 border border-white/10 flex justify-between items-center group hover:bg-white/10 transition-all">
                                                <div>
                                                    <p className="font-bold text-sm">{item.skill}</p>
                                                    <p className="text-xs text-gray-500">{item.resource}</p>
                                                </div>
                                                <span className="text-xs font-bold text-primary group-hover:translate-x-1 transition-transform">{item.duration} →</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </main>
    );
}
