import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const at = (seconds: number) => ({ "--at": `${seconds}s` }) as React.CSSProperties;

function Turbine({ x, y, scale, turn, start }: { x: number; y: number; scale: number; turn: number; start: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="hsl(210 70% 90%)">
      <polygon points="-3,-230 3,-230 7,0 -7,0" className="hero-grow" style={at(start)} />
      <g transform="translate(0 -230)">
        <g className="hero-pop" style={at(start + 0.5)}>
          <g className="hero-blades" style={{ ...at(start + 0.5), "--turn": `${turn}s` } as React.CSSProperties}>
            {[20, 140, 260].map((angle) => (
              <path key={angle} d="M-2.4 -3C-6 -22 -3.4 -62 0 -98C2.6 -62 3.4 -26 2.4 -3Z" transform={`rotate(${angle})`} />
            ))}
          </g>
          <circle r="6" />
          <circle r="2.5" fill="hsl(214 84% 26%)" />
        </g>
      </g>
    </g>
  );
}

function Palm({ x, y, scale, start }: { x: number; y: number; scale: number; start: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="hero-pop" style={at(start)}>
        <g className="hero-sway" style={at(-start * 3)}>
          <path d="M-4 0C-2 -40 2 -72 13 -104L17 -103C8 -70 5 -40 4 0Z" fill="hsl(24 32% 38%)" />
          <g transform="translate(15 -104)" fill="hsl(152 48% 36%)">
            {[-62, -28, 6, 40].flatMap((angle) => [
              <path key={angle} d="M0 0Q24 -18 50 6Q24 -5 0 0Z" transform={`rotate(${angle})`} />,
              <path key={`left${angle}`} d="M0 0Q24 -18 50 6Q24 -5 0 0Z" transform={`scale(-1 1) rotate(${angle})`} />,
            ])}
          </g>
        </g>
      </g>
    </g>
  );
}

function Cloud({ y, scale, x, start }: { y: number; scale: number; x: number; start: number }) {
  return (
    <g className="hero-cloud" style={{ ...at(start), transform: `translateX(${x}px)` }}>
      <g transform={`translate(0 ${y}) scale(${scale})`} fill="white" opacity="0.28">
        <path d="M14 34a12 12 0 0 1 2-24 18 18 0 0 1 33-5 14 14 0 0 1 21 9 10 10 0 0 1 0 20Z" />
      </g>
    </g>
  );
}

/** The sun and the wind make power, and the power line takes it to a home. The motion is in globals.css ("hero-"). */
export function HeroScene({ pauseLabel }: { pauseLabel: string }) {
  return (
    <div className="hero-scene relative xl:absolute xl:inset-y-0 xl:right-[max(0px,calc(50%-43rem))] xl:w-[38vw] xl:max-w-[34rem]">
      <input type="checkbox" id="pause-scene" className="hero-pause peer sr-only" />
      <svg
        viewBox="0 0 700 520"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
        className="pointer-events-none block h-60 w-full overflow-visible md:h-72 xl:h-full"
      >
        <defs>
          <radialGradient id="sun-glow">
            <stop offset="0" stopColor="hsl(43 96% 60%)" stopOpacity="0.5" />
            <stop offset="1" stopColor="hsl(43 96% 60%)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="shine">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.5" stopColor="white" stopOpacity="0.75" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <clipPath id="panel"><polygon points="486,385 566,385 576,413 476,413" /></clipPath>
        </defs>

        <g transform="translate(476 158)">
          <g className="hero-sunrise">
            <circle r="190" fill="url(#sun-glow)" className="hero-glow" />
            <g className="hero-rays" fill="hsl(43 96% 62%)">
              {Array.from({ length: 12 }, (_, i) => (
                <rect key={i} x="-3" y="-88" width="6" height="24" rx="3" transform={`rotate(${i * 30})`} />
              ))}
            </g>
            <circle r="48" fill="hsl(43 96% 56%)" />
          </g>
        </g>

        <Cloud y={64} scale={1.5} x={330} start={-34} />
        <Cloud y={150} scale={1} x={560} start={-8} />
        <Cloud y={24} scale={0.8} x={120} start={-58} />

        {/* The hills go past the edges of the drawing, so that they fill the full width of the page. */}
        <path fill="hsl(213 60% 40%)" d="M-2400 520V482C-1700 470-900 486-420 474C-160 466 40 408 190 396S380 424 470 408S640 366 760 392S1300 452 3000 440V520Z" />
        <Turbine x={86} y={436} scale={0.62} turn={7} start={0.35} />
        <Turbine x={318} y={420} scale={0.72} turn={6.2} start={0.5} />
        <path fill="hsl(213 70% 32%)" d="M-2400 520V500C-1500 490-700 502-300 490C-80 482 60 446 190 436S360 456 480 446S660 428 800 444S1500 488 3000 474V520Z" />
        <Turbine x={200} y={440} scale={1.06} turn={5} start={0.2} />
        <path fill="hsl(214 80% 17%)" d="M-2400 520V512C-1200 508-300 512 20 500C180 490 330 476 470 474S700 482 900 492S2000 506 3000 502V520Z" />

        <Palm x={428} y={478} scale={0.86} start={0.8} />
        <Palm x={622} y={480} scale={1.12} start={0.95} />

        <g className="hero-pop" style={{ ...at(0.65), transformOrigin: "524px 476px" }}>
          <rect x="446" y="466" width="156" height="10" fill="hsl(16 44% 42%)" />
          <rect x="456" y="416" width="136" height="50" fill="hsl(40 40% 96%)" />
          <polygon points="440,418 470,378 580,378 610,418" fill="hsl(18 66% 48%)" />
          <polygon points="486,385 566,385 576,413 476,413" fill="hsl(216 80% 20%)" />
          <path d="M481 399H571M506 385L501 413M526 385V413M546 385L551 413" stroke="hsl(210 80% 78%)" strokeWidth="1" opacity="0.7" />
          <g clipPath="url(#panel)"><rect x="440" y="380" width="34" height="38" fill="url(#shine)" className="hero-shine" /></g>
          <path d="M516 466V441a8 8 0 0 1 16 0V466Z" fill="hsl(214 84% 30%)" />
          {[474, 554].map((x) => (
            <g key={x}>
              <path d={`M${x} 456V439a10 10 0 0 1 20 0V456Z`} fill="hsl(214 34% 58%)" />
              <path d={`M${x} 456V439a10 10 0 0 1 20 0V456Z`} fill="hsl(43 100% 62%)" className="hero-window" />
            </g>
          ))}
        </g>

        <path d="M388 478V392M378 399H398" stroke="hsl(210 40% 82%)" strokeWidth="3.5" strokeLinecap="round" />
        <path id="power" d="M200 440C246 434 300 446 340 440S374 418 388 397Q420 424 470 400" fill="none" stroke="hsl(210 60% 86%)" strokeWidth="1.5" opacity="0.6" />
        <path
          d="M200 440C246 434 300 446 340 440S374 418 388 397Q420 424 470 400"
          pathLength={100}
          fill="none"
          stroke="hsl(43 100% 62%)"
          strokeWidth="4"
          strokeLinecap="round"
          className="hero-power"
        />
      </svg>
      <label
        htmlFor="pause-scene"
        title={pauseLabel}
        className={cn(
          "absolute bottom-3 left-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-gov/70 text-white hover:bg-gov motion-reduce:hidden",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-white peer-checked:[&_.pause]:hidden peer-checked:[&_.play]:block"
        )}
      >
        <span className="sr-only">{pauseLabel}</span>
        <Pause className="pause h-4 w-4" />
        <Play className="play hidden h-4 w-4" />
      </label>
    </div>
  );
}
