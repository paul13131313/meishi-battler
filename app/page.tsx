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
      <div
        className="comic-title text-lg tracking-wide"
        style={{ color: "#FFD600", textShadow: "2px 2px 0 #000" }}
      >
        {label}
      </div>
      <div
        className={`relative w-full aspect-[9/5] comic-card cursor-pointer transition-all overflow-hidden ${
          dragging ? "!border-[#FFD600] !bg-[#FFD600]/20" : "hover:border-white/50"
        } ${image ? "!border-[#FFD600]/60" : ""}`}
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
        {image ? (
          <img
            src={image}
            alt="名刺"
            className="w-full h-full object-contain p-2"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-white/40">
            <div className="text-4xl mb-2">+</div>
            <span className="text-sm font-bold">名刺をアップロード</span>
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
    <span className="tabular-nums">{current.toLocaleString()}</span>
  );
}

function ScouterLoading() {
  return (
    <div className="flex flex-col items-center gap-8 py-16">
      <div className="relative w-40 h-40">
        <div className="absolute inset-0 border-[6px] border-[#FFD600]/40 rounded-full animate-spin-slow" />
        <div className="absolute inset-4 border-4 border-white/20 rounded-full animate-spin-slow" style={{ animationDirection: "reverse" }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="comic-title text-xl text-[#FFD600]"
            style={{ textShadow: "2px 2px 0 #000" }}
          >
            解析中
          </div>
        </div>
      </div>
      <div className="text-white/70 text-lg font-bold tracking-wide">
        名刺のチカラを測定中...!!
      </div>
    </div>
  );
}

function ResultCard({
  data,
  image,
  isWinner,
  label,
  showResult,
}: {
  data: PlayerData;
  image: string | null;
  isWinner: boolean;
  label: string;
  showResult: boolean;
}) {
  const [countDone, setCountDone] = useState(false);
  const handleDone = useCallback(() => setCountDone(true), []);

  return (
    <div
      className={`flex-1 relative comic-card p-6 transition-all ${
        isWinner && countDone
          ? "!border-[#FFD600] animate-winner"
          : ""
      }`}
    >
      <div
        className="comic-title text-center text-base mb-4"
        style={{ color: "#FFD600", textShadow: "2px 2px 0 #000" }}
      >
        {label}
      </div>

      {image && (
        <div className="mb-4 rounded-xl overflow-hidden border-2 border-white/20">
          <img
            src={image}
            alt="名刺"
            className="w-full h-auto object-contain bg-white/5"
          />
        </div>
      )}

      <div className="space-y-2 mb-6">
        <div className="text-2xl font-extrabold">{data.name}</div>
        <div className="text-white/70 text-base font-bold">{data.company}</div>
        <div className="text-white/50 text-sm">{data.title}</div>
        {data.qualifications.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {data.qualifications.map((q, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1 bg-[#FFD600]/20 border-2 border-[#FFD600]/40 text-[#FFD600] rounded-full font-bold"
              >
                {q}
              </span>
            ))}
          </div>
        )}
        {data.special !== "なし" && data.special !== "不明" && (
          <div className="text-sm text-[#FF1744] font-bold mt-2">
            {data.special}
          </div>
        )}
      </div>

      <div className="border-t-2 border-white/20 pt-4">
        <div className="text-xs text-white/40 mb-2 tracking-widest font-bold uppercase">
          POWER LEVEL
        </div>
        <div
          className="comic-title text-5xl"
          style={{
            color: "#FFD600",
            textShadow: "3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000",
          }}
        >
          {showResult ? (
            <PowerCounter target={data.power} onDone={handleDone} />
          ) : (
            "---"
          )}
        </div>
      </div>

      {isWinner && countDone && (
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 animate-bounce-in">
          <div
            className="comic-btn bg-[#FF1744] text-white text-lg px-8 py-1"
            style={{ boxShadow: "3px 3px 0 #000" }}
          >
            WIN!!
          </div>
        </div>
      )}

      {showResult && (
        <div className="mt-4 space-y-1 text-xs text-white/30 font-bold">
          <div>
            企業 x{data.breakdown.companyMultiplier} / 肩書き{" "}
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
      <header className="text-center mb-16">
        <h1 className="comic-title text-5xl md:text-8xl mb-4">
          名刺<span style={{ color: "#FFD600" }}>バトラー</span>
        </h1>
        <p className="text-white/60 text-lg font-bold tracking-wide">
          大変お世話になっております。
        </p>
      </header>

      {/* Top Phase */}
      {phase === "top" && (
        <div className="flex flex-col items-center gap-12 w-full">
          <div className="comic-card p-8 w-full max-w-lg text-center">
            <div
              className="comic-title text-xl mb-6"
              style={{ color: "#FFD600", textShadow: "2px 2px 0 #000" }}
            >
              あそびかた
            </div>
            <div className="space-y-4 text-base text-white/70 font-bold">
              <p>1. 2枚の名刺を撮影・アップロード!!</p>
              <p>2. AIが名刺の情報を解析!!</p>
              <p>3. 企業・肩書き・資格・画数から戦闘力を算出!!</p>
              <p>4. より高い戦闘力の名刺が勝利!!!</p>
            </div>
          </div>
          <button
            onClick={() => setPhase("upload")}
            className="comic-btn bg-[#FFD600] text-black text-xl px-14 py-5 tracking-wide"
          >
            バトル開始だ!!!
          </button>
        </div>
      )}

      {/* Upload Phase */}
      {phase === "upload" && (
        <div className="flex flex-col items-center gap-10 w-full">
          {error && (
            <div className="comic-card !border-[#FF1744] bg-[#FF1744]/20 px-6 py-3 text-base font-bold">
              {error}
            </div>
          )}
          <div className="flex flex-col md:flex-row gap-8 w-full items-center">
            <UploadArea label="PLAYER 1" image={p1Image} onImage={setP1Image} />
            <div className="flex items-center justify-center">
              <span className="vs-text text-4xl animate-float">VS</span>
            </div>
            <UploadArea label="PLAYER 2" image={p2Image} onImage={setP2Image} />
          </div>
          <button
            onClick={startBattle}
            disabled={!p1Image || !p2Image}
            className={`comic-btn text-xl px-14 py-5 tracking-wide ${
              p1Image && p2Image
                ? "bg-[#FF1744] text-white cursor-pointer"
                : "bg-white/10 text-white/30 cursor-not-allowed !shadow-none !border-white/10"
            }`}
          >
            バトル開始!!!
          </button>
          <button
            onClick={reset}
            className="text-white/40 text-sm font-bold hover:text-white/70 transition-colors"
          >
            トップに戻る
          </button>
        </div>
      )}

      {/* Analyzing Phase */}
      {phase === "analyzing" && <ScouterLoading />}

      {/* Result Phase */}
      {phase === "result" && p1Data && p2Data && (
        <div className="flex flex-col items-center gap-10 w-full">
          <div className="flex flex-col md:flex-row gap-8 w-full">
            <ResultCard
              data={p1Data}
              image={p1Image}
              isWinner={p1Data.power > p2Data.power}
              label="PLAYER 1"
              showResult={showResult}
            />
            <div className="flex items-center justify-center">
              <span className="vs-text text-3xl">VS</span>
            </div>
            <ResultCard
              data={p2Data}
              image={p2Image}
              isWinner={p2Data.power > p1Data.power}
              label="PLAYER 2"
              showResult={showResult}
            />
          </div>
          {showResult && p1Data.power === p2Data.power && (
            <div
              className="comic-title text-3xl animate-bounce-in"
              style={{ color: "#FFD600", textShadow: "3px 3px 0 #000" }}
            >
              DRAW!!
            </div>
          )}
          <button
            onClick={reset}
            className="comic-btn bg-[#FFD600] text-black text-lg px-12 py-4 tracking-wide"
          >
            もう一度バトル!!!
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto pt-16 text-white/20 text-sm font-bold tracking-widest">
        MEISHI BATTLER
      </footer>
    </div>
  );
}
