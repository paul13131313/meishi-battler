"use client";

import { useState, useRef, useCallback, useEffect } from "react";

type PlayerData = {
  company: string;
  title: string;
  name: string;
  qualifications: string[];
  special: string;
  companyType: string;
  titleLevel: string;
  strokeCount: number;
  breakdown: {
    companyMultiplier: number;
    titleScore: number;
    qualScore: number;
    strokeScore: number;
    specialBonus: number;
  };
  power: number;
};

type Phase = "top" | "upload" | "analyzing" | "result";

function UploadArea({
  label,
  image,
  onImage,
}: {
  label: string;
  image: string | null;
  onImage: (data: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) onImage(e.target.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex-1 flex flex-col items-center gap-4">
      <div className="text-sm font-bold tracking-widest text-[#202DED] uppercase">
        {label}
      </div>
      <div
        className={`relative w-full aspect-[9/5] border border-white/10 rounded cursor-pointer transition-all overflow-hidden ${
          dragging ? "border-[#202DED] bg-[#202DED]/10" : "hover:border-white/30"
        } ${image ? "border-[#202DED]/50" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) handleFile(file);
        }}
      >
        <div className="hud-corner hud-corner-tl" />
        <div className="hud-corner hud-corner-tr" />
        <div className="hud-corner hud-corner-bl" />
        <div className="hud-corner hud-corner-br" />
        {image ? (
          <img
            src={image}
            alt="名刺"
            className="w-full h-full object-contain p-2"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-white/30">
            <svg
              className="w-10 h-10 mb-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-xs">名刺をアップロード</span>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
    </div>
  );
}

function PowerCounter({
  target,
  duration = 1000,
  onDone,
}: {
  target: number;
  duration?: number;
  onDone?: () => void;
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      setCurrent(value);
      if (progress >= 1) {
        clearInterval(interval);
        onDone?.();
      }
    }, 16);
    return () => clearInterval(interval);
  }, [target, duration, onDone]);

  return (
    <span className="font-[var(--font-display)] tabular-nums">{current.toLocaleString()}</span>
  );
}

function ScouterLoading() {
  return (
    <div className="flex flex-col items-center gap-8 py-16">
      <div className="relative w-48 h-48">
        <div className="absolute inset-0 border-2 border-[#202DED]/30 rounded-full animate-hud" />
        <div className="absolute inset-4 border border-[#202DED]/20 rounded-full" />
        <div className="absolute inset-8 border border-[#202DED]/10 rounded-full" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-[#202DED] text-xs tracking-[0.3em] uppercase animate-pulse">
            SCANNING
          </div>
        </div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-full bg-gradient-to-b from-transparent via-[#202DED]/40 to-transparent animate-scouter" />
      </div>
      <div className="text-white/40 text-sm tracking-widest">
        名刺を解析中...
      </div>
    </div>
  );
}

function ResultCard({
  data,
  isWinner,
  label,
  showResult,
  image,
}: {
  data: PlayerData;
  isWinner: boolean;
  label: string;
  showResult: boolean;
  image: string | null;
}) {
  const [countDone, setCountDone] = useState(false);
  const handleDone = useCallback(() => setCountDone(true), []);

  return (
    <div
      className={`flex-1 relative border rounded p-6 transition-all ${
        isWinner && countDone
          ? "border-[#FF6B5B] animate-winner"
          : "border-white/10"
      }`}
    >
      <div className="hud-corner hud-corner-tl" />
      <div className="hud-corner hud-corner-tr" />
      <div className="hud-corner hud-corner-bl" />
      <div className="hud-corner hud-corner-br" />

      <div className="text-xs text-[#202DED] tracking-widest mb-4 uppercase font-bold">
        {label}
      </div>

      {image && (
        <div className="mb-4 rounded overflow-hidden border border-white/10">
          <img
            src={image}
            alt="名刺"
            className="w-full h-auto object-contain bg-white/5"
          />
        </div>
      )}

      <div className="space-y-2 mb-6">
        <div className="text-xl font-bold">{data.name}</div>
        <div className="text-white/50 text-sm">{data.company}</div>
        <div className="text-white/40 text-xs">{data.title}</div>
        {data.qualifications.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {data.qualifications.map((q, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 border border-[#202DED]/30 text-[#202DED] rounded"
              >
                {q}
              </span>
            ))}
          </div>
        )}
        {data.special !== "なし" && data.special !== "不明" && (
          <div className="text-[10px] text-[#FF6B5B] mt-1">
            {data.special}
          </div>
        )}
      </div>

      <div className="border-t border-white/10 pt-4">
        <div className="text-xs text-white/30 mb-1 tracking-widest">
          POWER LEVEL
        </div>
        <div className="text-4xl font-black text-white">
          {showResult ? (
            <PowerCounter target={data.power} onDone={handleDone} />
          ) : (
            "---"
          )}
        </div>
      </div>

      {isWinner && countDone && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FF6B5B] text-white text-xs font-bold px-4 py-1 rounded tracking-widest">
          WIN
        </div>
      )}

      {showResult && (
        <div className="mt-4 space-y-1 text-[10px] text-white/25">
          <div>
            企業 ×{data.breakdown.companyMultiplier} / 肩書き{" "}
            {data.breakdown.titleScore}
          </div>
          <div>
            資格 +{data.breakdown.qualScore} / 画数 +{data.breakdown.strokeScore}
          </div>
          {data.breakdown.specialBonus > 0 && (
            <div>特殊 +{data.breakdown.specialBonus}</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("top");
  const [p1Image, setP1Image] = useState<string | null>(null);
  const [p2Image, setP2Image] = useState<string | null>(null);
  const [p1Data, setP1Data] = useState<PlayerData | null>(null);
  const [p2Data, setP2Data] = useState<PlayerData | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState("");

  const analyze = async (image: string): Promise<PlayerData> => {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "解析に失敗しました");
    }
    return res.json();
  };

  const startBattle = async () => {
    if (!p1Image || !p2Image) return;
    setPhase("analyzing");
    setError("");

    try {
      const [r1, r2] = await Promise.all([analyze(p1Image), analyze(p2Image)]);
      setP1Data(r1);
      setP2Data(r2);
      setPhase("result");
      setTimeout(() => setShowResult(true), 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
      setPhase("upload");
    }
  };

  const reset = () => {
    setPhase("top");
    setP1Image(null);
    setP2Image(null);
    setP1Data(null);
    setP2Data(null);
    setShowResult(false);
    setError("");
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-12 max-w-4xl mx-auto">
      {/* Header */}
      <header className="text-center mb-12">
        <h1
          className="text-5xl md:text-7xl font-black tracking-tight mb-3"
          style={{ fontFamily: "var(--font-display), serif" }}
        >
          名刺<span className="text-[#202DED]">バトラー</span>
        </h1>
        <p className="text-white/40 text-sm tracking-widest">
          大変お世話になっております。
        </p>
      </header>

      {/* Top Phase */}
      {phase === "top" && (
        <div className="flex flex-col items-center gap-10 w-full">
          <div className="relative border border-white/10 rounded p-8 w-full max-w-lg text-center">
            <div className="hud-corner hud-corner-tl" />
            <div className="hud-corner hud-corner-tr" />
            <div className="hud-corner hud-corner-bl" />
            <div className="hud-corner hud-corner-br" />
            <div className="text-xs text-[#202DED] tracking-widest mb-4 uppercase font-bold">
              RULES
            </div>
            <div className="space-y-3 text-sm text-white/50">
              <p>1. 2枚の名刺を撮影・アップロード</p>
              <p>2. AIが名刺の情報を解析</p>
              <p>3. 企業・肩書き・資格・画数から戦闘力を算出</p>
              <p>4. より高い戦闘力の名刺が勝利！</p>
            </div>
          </div>
          <button
            onClick={() => setPhase("upload")}
            className="bg-[#202DED] text-white font-bold text-lg px-12 py-4 rounded tracking-widest hover:bg-[#1a25c7] transition-colors uppercase"
          >
            Battle Start
          </button>
        </div>
      )}

      {/* Upload Phase */}
      {phase === "upload" && (
        <div className="flex flex-col items-center gap-8 w-full">
          {error && (
            <div className="text-[#FF6B5B] text-sm text-center">{error}</div>
          )}
          <div className="flex flex-col md:flex-row gap-8 w-full">
            <UploadArea label="Player 1" image={p1Image} onImage={setP1Image} />
            <div className="flex items-center justify-center">
              <span className="text-3xl font-black text-[#202DED]">VS</span>
            </div>
            <UploadArea label="Player 2" image={p2Image} onImage={setP2Image} />
          </div>
          <button
            onClick={startBattle}
            disabled={!p1Image || !p2Image}
            className={`font-bold text-lg px-12 py-4 rounded tracking-widest transition-all uppercase ${
              p1Image && p2Image
                ? "bg-[#FF6B5B] text-white hover:bg-[#e55a4a] cursor-pointer"
                : "bg-white/5 text-white/20 cursor-not-allowed"
            }`}
          >
            バトル開始
          </button>
          <button
            onClick={reset}
            className="text-white/30 text-xs hover:text-white/60 transition-colors"
          >
            トップに戻る
          </button>
        </div>
      )}

      {/* Analyzing Phase */}
      {phase === "analyzing" && <ScouterLoading />}

      {/* Result Phase */}
      {phase === "result" && p1Data && p2Data && (
        <div className="flex flex-col items-center gap-8 w-full">
          <div className="flex flex-col md:flex-row gap-6 w-full">
            <ResultCard
              data={p1Data}
              isWinner={p1Data.power > p2Data.power}
              label="Player 1"
              showResult={showResult}
              image={p1Image}
            />
            <div className="flex items-center justify-center">
              <span className="text-2xl font-black text-white/20">VS</span>
            </div>
            <ResultCard
              data={p2Data}
              isWinner={p2Data.power > p1Data.power}
              label="Player 2"
              showResult={showResult}
              image={p2Image}
            />
          </div>
          {showResult && p1Data.power === p2Data.power && (
            <div className="text-[#202DED] text-xl font-bold tracking-widest">
              DRAW
            </div>
          )}
          <button
            onClick={reset}
            className="bg-white/5 border border-white/10 text-white font-bold px-10 py-3 rounded tracking-widest hover:bg-white/10 transition-colors text-sm uppercase"
          >
            もう一度バトル
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto pt-16 text-white/15 text-xs tracking-widest">
        MEISHI BATTLER
      </footer>
    </div>
  );
}
