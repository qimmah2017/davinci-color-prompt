import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, random} from 'remotion';
import {RUQAA, ALMARAI} from './fonts';

// ===== الألوان =====
const INK = '#1a0f08';
const SIL = '#1e120a';
const GOLD = '#ecc47c';
const CREAM = '#f7ecd6';

const C = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// ===== المشاهد (بالإطارات، ٣٠ إطار بالثانية) =====
const SCENES = [153, 122, 148, 306, 196, 69, 139, 85, 645, 117, 171];
export const TOTAL = SCENES.reduce((a, b) => a + b, 0);
const STARTS = SCENES.map((_, i) => SCENES.slice(0, i).reduce((a, b) => a + b, 0));

// ===== النصوص =====
const shadow = '0 4px 22px rgba(15,8,3,.9), 0 2px 0 rgba(50,25,8,.95)';

const Words: React.FC<{
  text: string;
  start?: number;
  per?: number;
  font?: string;
  size: number;
  color?: string;
  weight?: number;
  style?: React.CSSProperties;
}> = ({text, start = 0, per = 6, font = ALMARAI, size, color = CREAM, weight = 800, style}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        direction: 'rtl',
        textAlign: 'center',
        fontFamily: font,
        fontSize: size,
        color,
        fontWeight: weight,
        lineHeight: 1.45,
        textShadow: shadow,
        ...style,
      }}
    >
      {text.split(' ').map((w, i) => {
        const t = f - start - i * per;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: '0 0.13em',
              opacity: interpolate(t, [0, 10], [0, 1], C),
              transform: `translateY(${interpolate(t, [0, 16], [34, 0], {...C, easing: ease})}px)`,
              filter: `blur(${interpolate(t, [0, 10], [8, 0], C)}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// كشف من اليمين لليسار (للخط المتصل)
const Wipe: React.FC<{start: number; dur: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  start,
  dur,
  children,
  style,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + dur], [0, 100], {...C, easing: Easing.inOut(Easing.quad)});
  return (
    <div style={{position: 'relative', ...style}}>
      <div style={{clipPath: `inset(-20% 0 -20% ${100 - p}%)`}}>{children}</div>
    </div>
  );
};

const TextLayer: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
  <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center'}}>
    <div style={{position: 'absolute', top, width: 900, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div
        style={{
          position: 'absolute',
          inset: '-80px -120px',
          background: 'radial-gradient(ellipse at center, rgba(20,10,4,.55) 0%, rgba(20,10,4,0) 70%)',
        }}
      />
      <div style={{position: 'relative'}}>{children}</div>
    </div>
  </AbsoluteFill>
);

// زخرفة صغيرة تحت العناوين
const Ornament: React.FC<{start: number; width?: number}> = ({start, width = 420}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 25], [0, 1], {...C, easing: ease});
  return (
    <svg width={width} height={30} style={{marginTop: 8, opacity: p}}>
      <line x1={width / 2} y1={15} x2={width / 2 - (width / 2 - 30) * p} y2={15} stroke={GOLD} strokeWidth={2} />
      <line x1={width / 2} y1={15} x2={width / 2 + (width / 2 - 30) * p} y2={15} stroke={GOLD} strokeWidth={2} />
      <rect x={width / 2 - 8} y={7} width={16} height={16} transform={`rotate(45 ${width / 2} 15)`} fill={GOLD} />
      <circle cx={30 + (width / 2 - 30) * (1 - p)} cy={15} r={3.5} fill={GOLD} />
      <circle cx={width - 30 - (width / 2 - 30) * (1 - p)} cy={15} r={3.5} fill={GOLD} />
    </svg>
  );
};

// ===== المشهد: كاميرا + انتقال بني غامق =====
const Scene: React.FC<{
  dur: number;
  zoom?: [number, number];
  pan?: [number, number];
  panY?: [number, number];
  shake?: number;
  art: React.ReactNode;
  children?: React.ReactNode;
}> = ({dur, zoom = [1.02, 1.1], pan = [0, 0], panY = [0, 0], shake = 0, art, children}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], zoom, {easing: Easing.inOut(Easing.sin)});
  const x = interpolate(f, [0, dur], pan, {easing: Easing.inOut(Easing.sin)}) + Math.sin(f * 1.7) * shake;
  const y = interpolate(f, [0, dur], panY, {easing: Easing.inOut(Easing.sin)}) + Math.cos(f * 2.3) * shake;
  const fade = Math.min(interpolate(f, [0, 12], [0, 1], C), interpolate(f, [dur - 12, dur], [1, 0], C));
  return (
    <AbsoluteFill style={{backgroundColor: INK}}>
      <AbsoluteFill style={{opacity: fade}}>
        <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`}}>
          <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
            {art}
          </svg>
        </AbsoluteFill>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ===== عناصر الرسم (أسلوب خيال الظل) =====
const Sky: React.FC<{id: string; stops: string[]; sun?: {x: number; y: number; r: number}; stars?: boolean}> = ({
  id,
  stops,
  sun,
  stars,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          {stops.map((c, i) => (
            <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor="#fff1c9" />
          <stop offset="0.35" stopColor="#ffd98a" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#f7a554" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f7a554" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}-sky)`} />
      {stars &&
        new Array(70).fill(0).map((_, i) => (
          <circle
            key={i}
            cx={random(`sx${id}${i}`) * 1080}
            cy={random(`sy${id}${i}`) * 900}
            r={1 + random(`sr${id}${i}`) * 2}
            fill="#fff3d6"
            opacity={0.3 + 0.5 * Math.abs(Math.sin(f / 18 + i))}
          />
        ))}
      {sun && (
        <g>
          <circle cx={sun.x} cy={sun.y} r={sun.r * 3} fill={`url(#${id}-sun)`} />
          <circle cx={sun.x} cy={sun.y} r={sun.r} fill="#ffe3a3" opacity={0.95} />
        </g>
      )}
    </g>
  );
};

const Dune: React.FC<{y: number; color: string; amp?: number; seed?: number; shift?: number}> = ({
  y,
  color,
  amp = 50,
  seed = 1,
  shift = 0,
}) => {
  let d = `M${-400 + shift},2300 L${-400 + shift},${y}`;
  for (let x = -400; x <= 1500; x += 40) {
    const yy = y + Math.sin(x / 260 + seed) * amp + Math.sin(x / 97 + seed * 2.3) * amp * 0.25;
    d += ` L${x + shift},${yy.toFixed(1)}`;
  }
  d += ` L${1500 + shift},2300 Z`;
  return <path d={d} fill={color} />;
};

const Dust: React.FC<{n?: number; color?: string}> = ({n = 40, color = '#ffd99a'}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const sp = 0.3 + random(`ds${i}`) * 0.8;
        const y = (random(`dy${i}`) * 2000 - f * sp * 1.6 + 4000) % 2000;
        const x = random(`dx${i}`) * 1080 + Math.sin(f / 30 + i) * 20;
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`dr${i}`) * 3} fill={color} opacity={0.15 + random(`do${i}`) * 0.35} />;
      })}
    </g>
  );
};

const Tent: React.FC<{x: number; y: number; s?: number; glow?: boolean}> = ({x, y, s = 1, glow = true}) => {
  const f = useCurrentFrame();
  const flick = 0.75 + 0.25 * Math.sin(f * 0.9) * Math.sin(f * 0.37);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`fire${x}`} cx="0.5" cy="1" r="1">
          <stop offset="0" stopColor="#ffcf7a" />
          <stop offset="0.5" stopColor="#d9732f" />
          <stop offset="1" stopColor="#5a2410" />
        </radialGradient>
      </defs>
      <line x1={30} y1={-120} x2={-90} y2={0} stroke={SIL} strokeWidth={3} />
      <line x1={490} y1={-120} x2={620} y2={0} stroke={SIL} strokeWidth={3} />
      <line x1={260} y1={-135} x2={260} y2={-135} stroke={SIL} />
      <rect x={128} y={-185} width={7} height={40} fill={SIL} />
      <rect x={388} y={-190} width={7} height={40} fill={SIL} />
      <path d="M0,0 L30,-120 L130,-152 L260,-136 L390,-156 L490,-120 L520,0 Z" fill={SIL} />
      {[60, 110, 160].map((yy) => (
        <path key={yy} d={`M${20 + yy / 8},${-yy + 30} L${500 - yy / 8},${-yy + 30}`} stroke="#3a2416" strokeWidth={2} opacity={0.6} />
      ))}
      {glow && (
        <g opacity={flick}>
          <path d="M205,0 L215,-98 L305,-98 L315,0 Z" fill={`url(#fire${x})`} />
          <ellipse cx={260} cy={6} rx={140} ry={16} fill="#ffb560" opacity={0.25} />
        </g>
      )}
    </g>
  );
};

const OldMan: React.FC<{x: number; y: number; s?: number; cane?: boolean; flip?: boolean; raise?: boolean}> = ({
  x,
  y,
  s = 1,
  cane = true,
  flip = false,
  raise = false,
}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} fill={SIL}>
    <path d="M-70,0 C-75,-60 -60,-120 -40,-150 C-20,-170 20,-170 40,-150 C55,-130 60,-100 62,-70 C90,-60 120,-40 125,-10 C127,0 120,5 110,5 Z" />
    <circle cx={2} cy={-186} r={26} />
    <path d="M-30,-200 C-20,-224 22,-224 32,-200 L46,-138 C20,-150 -20,-150 -48,-133 Z" />
    <rect x={-29} y={-214} width={60} height={9} rx={4} fill="#3b2617" />
    <path d="M18,-176 C30,-160 22,-146 8,-150 Z" />
    {cane && <rect x={92} y={-132} width={7} height={138} rx={3} transform="rotate(8 95 -132)" />}
    {raise ? (
      <path d="M20,-132 L78,-205 L90,-197 L34,-120 Z" />
    ) : (
      <path d="M20,-132 C50,-122 75,-118 95,-121 L95,-108 C72,-102 45,-102 18,-110 Z" />
    )}
  </g>
);

const Child: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  const a = Math.sin(f / 5) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fill={SIL}>
      <rect x={-15} y={-70} width={11} height={70} rx={4} />
      <rect x={4} y={-70} width={11} height={70} rx={4} />
      <path d="M-24,-55 L-19,-132 C-10,-144 10,-144 19,-132 L24,-55 Z" />
      <circle cx={0} cy={-155} r={17} />
      <g transform={`rotate(${a} 12 -128)`}>
        <path d="M8,-132 L42,-205 L53,-200 L19,-124 Z" />
        <rect x={45} y={-226} width={6} height={22} rx={3} transform="rotate(25 48 -215)" />
      </g>
      <path d="M-16,-128 L-30,-80 L-21,-77 L-8,-120 Z" />
    </g>
  );
};

const PerchedFalcon: React.FC<{x: number; y: number; s?: number; bob?: number; rope?: boolean}> = ({
  x,
  y,
  s = 1,
  bob = 0,
  rope = false,
}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fill={SIL}>
      {rope && (
        <g transform={`rotate(${Math.sin(f / 14) * 14} 2 0)`}>
          <path d="M2,0 C8,30 -6,60 4,100 C8,115 0,125 -3,130" stroke={SIL} strokeWidth={3.5} fill="none" />
        </g>
      )}
      <path d="M-10,-10 L-18,34 L20,34 L12,-10 Z" />
      <path d="M-6,-2 L-10,4 M6,-2 L10,4" stroke={SIL} strokeWidth={4} />
      <g transform={`rotate(${bob} 0 -100)`}>
        <path d="M0,-132 C-14,-132 -23,-121 -23,-110 L-36,-103 C-38,-98 -31,-95 -25,-98 L-21,-95 C-26,-70 -28,-40 -17,-12 L-8,2 L12,2 L19,-14 C28,-44 25,-82 17,-112 C13,-125 8,-132 0,-132 Z" />
        <circle cx={-8} cy={-114} r={3.2} fill="#f2b553" />
      </g>
    </g>
  );
};

const FlyingFalcon: React.FC<{x: number; y: number; s?: number; phase: number; flip?: boolean}> = ({x, y, s = 1, phase, flip}) => {
  const k = Math.cos(phase);
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} fill={SIL}>
      <g transform={`scale(1,${k * 0.8})`} opacity={0.75}>
        <path d="M-5,-4 C10,-55 50,-100 120,-118 C92,-82 70,-45 38,-4 Z" />
      </g>
      <ellipse cx={0} cy={0} rx={52} ry={14} />
      <circle cx={-50} cy={-5} r={13} />
      <path d="M-62,-6 L-74,0 L-60,2 Z" />
      <path d="M44,-6 L96,-14 L100,8 L44,8 Z" />
      <g transform={`scale(1,${k})`}>
        <path d="M-15,-4 C0,-62 40,-112 118,-134 C86,-92 62,-50 28,-4 Z" />
      </g>
    </g>
  );
};

const Camel: React.FC<{x: number; y: number; s?: number; walk?: number; rider?: 'none' | 'sit' | 'arm'; deco?: boolean}> = ({
  x,
  y,
  s = 1,
  walk = 0,
  rider = 'none',
  deco = false,
}) => {
  const f = useCurrentFrame();
  const leg = (i: number) => Math.sin(walk + i * Math.PI) * 14;
  const bob = Math.abs(Math.sin(walk)) * 6;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} fill={SIL}>
      {[-110, -84, 82, 108].map((lx, i) => (
        <rect key={lx} x={lx - 8} y={-205} width={16} height={205} rx={6} transform={`rotate(${leg(i)} ${lx} -205)`} />
      ))}
      <g transform={`translate(0,${-bob})`}>
        <ellipse cx={0} cy={-232} rx={138} ry={56} />
        <ellipse cx={-14} cy={-282} rx={72} ry={56} />
        <path d="M100,-255 C150,-262 160,-322 176,-362 L202,-356 C192,-310 176,-240 124,-205 Z" />
        <ellipse cx={208} cy={-362} rx={38} ry={17} />
        <path d="M186,-376 L190,-392 L198,-376 Z" />
        <path d="M-134,-246 C-156,-224 -154,-196 -146,-176" stroke={SIL} strokeWidth={8} fill="none" />
        {deco && (
          <g>
            <path d="M-80,-300 C-40,-345 30,-345 60,-300 L60,-270 L-80,-270 Z" fill="#7a2a1f" />
            {new Array(9).fill(0).map((_, i) => (
              <path
                key={i}
                d={`M${-75 + i * 16},-270 l8,${30 + (i % 2) * 10} l8,-${30 + (i % 2) * 10} Z`}
                fill={i % 3 === 0 ? '#c9a14a' : i % 3 === 1 ? '#b8352a' : '#3f6b3a'}
                transform={`rotate(${Math.sin(f / 6 + i) * 6} ${-67 + i * 16} -270)`}
              />
            ))}
            {[150, 165, 180].map((nx, i) => (
              <circle key={nx} cx={nx} cy={-280 - i * 25} r={7} fill={i === 1 ? '#3f6b3a' : '#b8352a'} />
            ))}
          </g>
        )}
        {rider !== 'none' && (
          <g>
            <path d="M-50,-330 C-48,-380 -30,-410 -10,-410 C12,-410 25,-380 28,-330 Z" />
            <circle cx={-8} cy={-432} r={22} />
            <path d="M-34,-445 C-24,-468 12,-468 22,-445 L34,-395 C10,-405 -20,-405 -42,-392 Z" />
            {rider === 'arm' ? (
              <path d="M5,-395 L95,-430 L100,-418 L12,-380 Z" />
            ) : (
              <path d="M5,-395 L40,-350 L30,-344 L-2,-382 Z" />
            )}
          </g>
        )}
      </g>
    </g>
  );
};

// ===== المشاهد =====
const StandingMan: React.FC<{x: number; y: number; s?: number; arm?: number; flip?: boolean}> = ({x, y, s = 1, arm = 0, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} fill={SIL}>
    <path d="M-38,0 L-30,-190 C-26,-225 26,-225 30,-190 L38,0 Z" />
    <circle cx={2} cy={-245} r={24} />
    <path d="M-28,-258 C-18,-280 22,-280 32,-258 L42,-190 C18,-200 -18,-200 -42,-186 Z" />
    <rect x={-27} y={-270} width={58} height={8} rx={4} fill="#3b2617" />
    <g transform={`rotate(${-arm} 18 -200)`}>
      <path d="M14,-205 L95,-190 L94,-176 L12,-186 Z" />
    </g>
    <path d="M-16,-200 L-30,-110 L-20,-108 L-4,-196 Z" />
  </g>
);

const Fire: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  const k = (i: number) => 0.85 + 0.15 * Math.sin(f * 0.8 + i * 2) * Math.sin(f * 0.31 + i);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <circle cx={0} cy={-40} r={300} fill="#ffb15e" opacity={0.16 * k(0)} />
      <rect x={-60} y={-12} width={120} height={14} rx={7} fill="#2a160b" transform="rotate(12)" />
      <rect x={-60} y={-12} width={120} height={14} rx={7} fill="#2a160b" transform="rotate(-12)" />
      <g transform={`scale(1,${k(1)})`}>
        <path d="M-40,0 C-50,-60 -10,-80 0,-140 C15,-90 50,-60 40,0 Z" fill="#e8742e" />
      </g>
      <g transform={`scale(1,${k(2)})`}>
        <path d="M-25,0 C-30,-45 -5,-60 2,-100 C12,-65 32,-45 25,0 Z" fill="#f6b04d" />
      </g>
      <g transform={`scale(1,${k(3)})`}>
        <path d="M-12,0 C-14,-25 0,-35 3,-58 C8,-35 16,-25 12,0 Z" fill="#fff0b8" />
      </g>
      {new Array(8).fill(0).map((_, i) => {
        const t = (f * 2 + i * 23) % 120;
        return <circle key={i} cx={Math.sin(i * 3 + t / 15) * 30} cy={-40 - t * 2} r={3} fill="#ffd27a" opacity={interpolate(t, [0, 20, 120], [0, 0.9, 0], C)} />;
      })}
    </g>
  );
};

const Plate: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <defs>
      <radialGradient id={`brass${x}`} cx="0.4" cy="0.3">
        <stop offset="0" stopColor="#f3c771" />
        <stop offset="0.6" stopColor="#a8702d" />
        <stop offset="1" stopColor="#4f300f" />
      </radialGradient>
    </defs>
    <ellipse cx={0} cy={0} rx={200} ry={50} fill={`url(#brass${x})`} />
    <ellipse cx={0} cy={-8} rx={165} ry={36} fill="#6b3c16" />
    {[[-80, -18], [-10, -28], [60, -16], [10, -45]].map(([mx, my], i) => (
      <ellipse key={i} cx={mx} cy={my} rx={55} ry={26} fill={i % 2 ? '#8b4a24' : '#a85d2e'} />
    ))}
  </g>
);

const NightSky: React.FC<{id: string}> = ({id}) => (
  <Sky id={id} stops={['#0b0614', '#1d1020', '#3a1c14', '#5a2a16']} stars sun={{x: 820, y: 360, r: 60}} />
);

const Moon: React.FC = () => (
  <g>
    <circle cx={820} cy={360} r={64} fill="#f6ecd2" />
    <circle cx={845} cy={345} r={58} fill="#1a0f18" opacity={0.0} />
  </g>
);

// ١ الهوك
const S1: React.FC = () => {
  const f = useCurrentFrame();
  const eye = interpolate(f, [105, 120], [0, 1], C);
  return (
    <Scene
      dur={SCENES[0]}
      zoom={[1.0, 1.14]}
      art={
        <g>
          <NightSky id="s1" />
          <Dune y={1400} color="#24120a" amp={20} seed={2} />
          <Tent x={280} y={1480} s={1.0} />
          <PerchedFalcon x={280 + 391} y={1480 - 190} s={1.2} />
          <circle cx={280 + 391 - 10} cy={1480 - 190 - 137} r={6} fill="#ffb347" opacity={eye} />
          <Fire x={540} y={1640} s={1.1} />
          <OldMan x={240} y={1680} s={1.0} />
          <OldMan x={400} y={1700} s={0.9} cane={false} />
          <OldMan x={700} y={1700} s={0.9} cane={false} flip />
          <OldMan x={860} y={1680} s={1.0} cane={false} flip />
          <Dune y={1690} color={SIL} amp={8} seed={3} />
        </g>
      }
    >
      <TextLayer top={420}>
        <Words text="ذبح ذبيحة…" start={2} per={10} size={84} />
        <Words text="وعزم جماعته كلهم…" start={40} per={10} size={70} />
        <Words text="لكن مين كان ضيفه؟!" start={100} per={8} font={RUQAA} weight={700} size={126} color={GOLD} style={{marginTop: 20}} />
      </TextLayer>
    </Scene>
  );
};

// ٢ حمود السبوتي
const S2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene
      dur={SCENES[1]}
      zoom={[1.2, 1.12]}
      pan={[140, -60]}
      art={
        <g>
          <Sky id="s2" stops={['#5e2a16', '#b55a2b', '#eaa05a', '#f6cf8e']} sun={{x: 820, y: 980, r: 120}} />
          <Dune y={1180} color="#8a4a26" amp={60} seed={1} shift={-f * 0.2} />
          <Dune y={1290} color="#5c2f18" amp={50} seed={3} shift={-f * 0.45} />
          <Tent x={60} y={1420} s={0.95} />
          <OldMan x={850} y={1440} s={1.3} />
          <Dune y={1440} color={SIL} amp={18} seed={5} />
          <Dust n={35} />
        </g>
      }
    >
      <TextLayer top={300}>
        <Words text="في البادية…" start={6} per={10} font={RUQAA} weight={700} size={150} color={GOLD} />
        <Ornament start={26} />
        <Words text="شيخٌ كبير… اسمه" start={38} per={7} size={64} style={{marginTop: 30}} />
        <Words text="حمود السبوتي" start={78} per={10} font={RUQAA} weight={700} size={124} color={GOLD} />
      </TextLayer>
    </Scene>
  );
};

// ٣ لقيت طير
const S3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene
      dur={SCENES[2]}
      zoom={[1.05, 1.16]}
      panY={[60, -30]}
      shake={f > 85 && f < 140 ? 1.2 : 0}
      art={
        <g>
          <Sky id="s3" stops={['#4a1f10', '#a4502a', '#e59a55', '#f3c98a']} sun={{x: 260, y: 1050, r: 90}} />
          <Dune y={1320} color="#6b3a1e" amp={45} seed={2} />
          <Tent x={40} y={1560} s={1.6} glow />
          <PerchedFalcon x={40 + 391 * 1.6 + 5} y={1560 - 190 * 1.6} s={1.5} bob={Math.sin(f / 10) * 8} />
          <g transform="translate(1800,0) scale(-1,1)">
            <Child x={900} y={1640} s={1.7} />
          </g>
          <Dune y={1630} color={SIL} amp={14} seed={4} />
          <Dust n={25} />
        </g>
      }
    >
      <TextLayer top={330}>
        <Words text="في يوم سمع واحد من أحفاده ينادي" start={6} per={9} size={56} />
        <Words text="«لقيت طير!" start={88} per={9} font={RUQAA} weight={700} size={130} color={GOLD} />
        <Words text="لقيت طير!»" start={116} per={9} font={RUQAA} weight={700} size={130} color={GOLD} />
      </TextLayer>
    </Scene>
  );
};

// ٤ مسح على بطنه… والحبل
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const hy = interpolate(f, [0, 70], [520, 0], {...C, easing: ease});
  const stroke = Math.sin(f / 10) * 18;
  const b = interpolate(f, [132, 150], [0, 1], C);
  const a = 1 - b;
  return (
    <Scene
      dur={SCENES[3]}
      zoom={[1.0, 1.1]}
      art={
        <g>
          <Sky id="s4" stops={['#2a120a', '#6e2e17', '#b5622f', '#d99252']} />
          <g opacity={a}>
            <circle cx={540} cy={800} r={560} fill="#f2b56b" opacity={0.12} />
            <g transform="translate(560,380) scale(2.4)" fill={SIL}>
              <path d="M80,0 C40,0 15,25 12,60 L-30,78 C-38,84 -32,94 -20,92 L10,90 C2,160 0,260 30,420 L220,420 C210,260 200,140 170,60 C155,20 120,0 80,0 Z" />
              <circle cx={50} cy={50} r={8} fill="#f2a63f" />
              <circle cx={48} cy={50} r={4} fill="#0b0503" />
              <rect x={38} y={38} width={26} height={10} fill={SIL} />
              {new Array(7).fill(0).map((_, i) => (
                <path key={i} d={`M${40 + i * 22},${150 + (i % 2) * 20} q14,24 0,46`} stroke="#3c2516" strokeWidth={3} fill="none" />
              ))}
            </g>
            <g transform={`translate(${250 + stroke},${1050 + hy}) rotate(-28) scale(2.3)`} fill="#2b1a0f">
              <path d="M0,200 L0,90 C0,70 20,70 22,90 L22,40 C22,20 44,20 44,40 L44,30 C44,10 66,10 66,30 L66,40 C66,20 88,20 88,40 L88,100 L100,80 C110,65 128,75 120,95 L95,160 C85,185 70,200 60,200 Z" />
              <rect x={-4} y={195} width={70} height={260} />
            </g>
          </g>
          <g opacity={b}>
            <circle cx={480} cy={1240} r={300} fill="#f2b56b" opacity={0.14 + 0.05 * Math.sin(f / 6)} />
            <path d="M600,260 C800,260 900,500 880,780 C860,960 730,1060 620,1090 L540,1250 L575,1262 L640,1100 C560,1090 480,1030 460,950 C430,800 430,480 600,260 Z" fill={SIL} />
            {new Array(6).fill(0).map((_, i) => (
              <path key={i} d={`M${560 + (i % 3) * 90},${520 + Math.floor(i / 3) * 160} q-30,30 -10,60`} stroke="#3c2516" strokeWidth={5} fill="none" />
            ))}
            <rect x={458} y={1150} width={42} height={180} rx={16} fill={SIL} transform="rotate(10 478 1150)" />
            <path d="M-120,1920 L110,1380 C140,1320 230,1300 280,1330 L440,1450 L320,1920 Z" fill="#2b1a0f" />
            <ellipse cx={360} cy={1380} rx={140} ry={85} fill="#2b1a0f" />
            {[[470, 1320, 330, 1345], [480, 1325, 380, 1370], [490, 1325, 450, 1380]].map(([x1, y1, x2, y2], i) => (
              <path key={i} d={`M${x1},${y1} Q${(x1 + x2) / 2},${y1 - 25} ${x2},${y2}`} stroke={SIL} strokeWidth={18} fill="none" strokeLinecap="round" />
            ))}
            <ellipse cx={482} cy={1225} rx={30} ry={10} fill="none" stroke="#e2bd77" strokeWidth={8} />
            <g transform={`rotate(${Math.sin(f / 9) * 12} 474 1232)`}>
              <path d="M474,1232 C462,1290 494,1330 472,1400" stroke="#e2bd77" strokeWidth={7} fill="none" strokeLinecap="round" />
            </g>
            <circle cx={480} cy={1260} r={90} fill="#ffd98a" opacity={0.12 + 0.08 * Math.sin(f / 5)} />
          </g>
        </g>
      }
    >
      <AbsoluteFill style={{opacity: interpolate(f, [124, 136], [1, 0], C)}}>
        <TextLayer top={260}>
          <Words text="جاه حمود وأخذ الطير…" start={6} per={12} size={58} />
          <Words text="مسح على بطنه…" start={68} per={10} size={72} />
          <Words text="لقاه جوعان" start={105} per={10} font={RUQAA} weight={700} size={130} color={GOLD} />
        </TextLayer>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: interpolate(f, [138, 146], [0, 1], C)}}>
        <TextLayer top={240}>
          <Words text="ومسك رجله… لقى فيها" start={140} per={12} size={62} />
          <Words text="حبل صغير" start={196} per={10} font={RUQAA} weight={700} size={130} color={GOLD} />
          <Words text="فعرف إنه طيرٌ حر… ضايع من راعيه" start={228} per={11} size={54} style={{marginTop: 10}} />
        </TextLayer>
      </AbsoluteFill>
    </Scene>
  );
};

// ٥ جا الليل والعزيمة
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const arm = interpolate(f, [122, 142], [0, 35], {...C, easing: ease});
  return (
    <Scene
      dur={SCENES[4]}
      zoom={[1.12, 1.02]}
      art={
        <g>
          <NightSky id="s5" />
          <Dune y={1420} color="#24120a" amp={18} seed={6} />
          <Tent x={-60} y={1560} s={1.0} />
          <Fire x={560} y={1660} s={0.9} />
          <StandingMan x={400} y={1690} s={1.25} arm={arm} />
          <OldMan x={760} y={1700} s={0.95} cane={false} flip />
          <OldMan x={930} y={1690} s={1.0} cane={false} flip />
          <Dune y={1690} color={SIL} amp={8} seed={7} />
        </g>
      }
    >
      <TextLayer top={300}>
        <Words text="وجا الليل…" start={6} per={8} font={RUQAA} weight={700} size={110} color={GOLD} />
        <Words text="وذبح ذبيحة… وعزم جماعته كلهم" start={34} per={15} size={58} style={{marginTop: 10}} />
        <Words text="«يا الله حيّه… اقلطوا»" start={136} per={15} font={RUQAA} weight={700} size={112} color={GOLD} style={{marginTop: 20}} />
      </TextLayer>
    </Scene>
  );
};

// ٦ عشاء الطير
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const bob = f > 10 ? Math.max(0, Math.sin(f / 4)) * 28 : 0;
  return (
    <Scene
      dur={SCENES[5]}
      zoom={[1.15, 1.03]}
      art={
        <g>
          <NightSky id="s6" />
          <ellipse cx={540} cy={1500} rx={600} ry={260} fill="#ffb15e" opacity={0.18 + 0.06 * Math.sin(f / 3)} />
          <Dune y={1400} color="#2a160b" amp={10} seed={6} />
          <Plate x={620} y={1520} s={1.6} />
          {[0, 1, 2].map((i) => {
            const t = (f + i * 30) % 90;
            return (
              <path
                key={i}
                d={`M${540 + i * 80},1440 c-20,-40 20,-70 0,-110 c-20,-40 20,-70 0,-110`}
                stroke="#f7e3c0"
                strokeWidth={6}
                fill="none"
                strokeLinecap="round"
                opacity={interpolate(t, [0, 30, 90], [0, 0.35, 0], C)}
                transform={`translate(0,${-t * 1.5})`}
              />
            );
          })}
          <PerchedFalcon x={300} y={1470} s={2.6} bob={-bob} />
        </g>
      }
    >
      <TextLayer top={340}>
        <Words text="وعطى الطير عشاه…" start={4} per={7} size={72} />
        <Words text="من الذبيحة" start={34} per={10} font={RUQAA} weight={700} size={140} color={GOLD} />
      </TextLayer>
    </Scene>
  );
};

// ٧ من ضيفك؟
const S7: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene
      dur={SCENES[6]}
      zoom={[1.0, 1.12]}
      art={
        <g>
          <NightSky id="s7" />
          <Dune y={1380} color="#24120a" amp={18} seed={9} />
          <Tent x={300} y={1450} s={0.8} />
          <PerchedFalcon x={300 + 391 * 0.8} y={1450 - 190 * 0.8} s={0.9} />
          <ellipse cx={540} cy={1640} rx={520} ry={180} fill="#ffb15e" opacity={0.16 + 0.05 * Math.sin(f / 3)} />
          <Plate x={540} y={1650} s={1.3} />
          <OldMan x={180} y={1700} s={1.05} />
          <OldMan x={330} y={1720} s={0.95} cane={false} />
          <OldMan x={750} y={1720} s={0.95} cane={false} flip />
          <OldMan x={900} y={1700} s={1.05} cane={false} flip raise={f > 90} />
          <Dune y={1710} color={SIL} amp={8} seed={10} />
        </g>
      }
    >
      <TextLayer top={320}>
        <Words text="وهم يتعشون…" start={5} per={10} size={64} />
        <Words text="سأله واحد من الضيوف" start={38} per={9} size={58} />
        <Words text="«يا حمود… من ضيفك؟»" start={92} per={11} font={RUQAA} weight={700} size={124} color={GOLD} style={{marginTop: 20}} />
      </TextLayer>
    </Scene>
  );
};

// ٨ ضيفي هالطير الحر
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [50, 54, 78], [0, 0.5, 0], C);
  return (
    <Scene
      dur={SCENES[7]}
      zoom={[1.0, 1.15]}
      art={
        <g>
          <NightSky id="s8" />
          <ellipse cx={600} cy={1400} rx={560} ry={420} fill="#ffb15e" opacity={0.2 + 0.05 * Math.sin(f / 3)} />
          <Dune y={1500} color="#24120a" amp={14} seed={11} />
          <rect x={770} y={1180} width={18} height={420} fill={SIL} />
          <rect x={690} y={1170} width={180} height={18} rx={9} fill={SIL} />
          <PerchedFalcon x={780} y={1172} s={2.4} />
          <circle cx={780 - 8 * 2.4} cy={1172 - 114 * 2.4} r={9} fill="#ffb347" opacity={interpolate(f, [48, 58], [0, 1], C)} />
          <OldMan x={300} y={1720} s={2.0} />
          <Dune y={1700} color={SIL} amp={8} seed={12} />
          <rect x={-300} y={-300} width={1680} height={2520} fill="#fff4d8" opacity={flash} />
        </g>
      }
    >
      <TextLayer top={300}>
        <Words text="رد حمود" start={3} per={10} size={64} />
        <Words text="«ضيفي…" start={30} per={8} size={90} />
        <Words
          text="هالطير الحر»"
          start={50}
          per={9}
          font={RUQAA}
          weight={700}
          size={interpolate(f, [50, 60, 72], [140, 180, 160], C)}
          color={GOLD}
        />
      </TextLayer>
    </Scene>
  );
};

// ٩ القصيدة
const S9: React.FC = () => {
  const f = useCurrentFrame();
  const line = (text: string, start: number) => {
    const p = interpolate(f, [start, start + 60], [0, 1], {...C, easing: Easing.inOut(Easing.quad)});
    return (
      <div style={{position: 'relative'}}>
        <Wipe start={start} dur={60}>
          <div style={{fontFamily: RUQAA, fontWeight: 700, fontSize: 72, color: '#3a2212', direction: 'rtl', padding: '0 20px', lineHeight: 1.6}}>
            {text}
          </div>
        </Wipe>
        {p > 0 && p < 1 && (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              right: `${p * 100}%`,
              width: 18,
              height: 18,
              borderRadius: 9,
              background: '#ffe6a8',
              boxShadow: '0 0 30px 12px rgba(255,200,110,.8)',
            }}
          />
        )}
      </div>
    );
  };
  return (
    <Scene
      dur={SCENES[8]}
      zoom={[1.02, 1.06]}
      art={
        <g>
          <rect x={-300} y={-300} width={1680} height={2520} fill="#2a170c" />
          <defs>
            <radialGradient id="paper" cx="0.5" cy="0.45">
              <stop offset="0" stopColor="#f3e2bf" />
              <stop offset="0.75" stopColor="#dcc08e" />
              <stop offset="1" stopColor="#b48d55" />
            </radialGradient>
          </defs>
          <rect x={80} y={480} width={920} height={960} rx={14} fill="url(#paper)" />
          <rect x={110} y={510} width={860} height={900} rx={8} fill="none" stroke="#8a5d2a" strokeWidth={3} />
          <g opacity={0.09}>
            <FlyingFalcon x={540} y={1000} s={3.4} phase={0.4} />
          </g>
        </g>
      }
    >
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <Words text="وقال فيها الشاعر محمد ابن عاصي" start={5} per={8} size={42} color="#7a4f22" style={{textShadow: 'none', marginBottom: 20}} />
          {line('أنا أسألك يا حمود يا مضيف الطير', 82)}
          {line('وش ضيفتك للطير يا وي ضيفه', 222)}
          <Ornament start={330} width={300} />
          {line('والله أعلم ما تعرف المخاسير', 362)}
          {line('تذبح طلي للطير كله عليفه', 502)}
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

// ١٠ جا راعيه وأخذه
const S10: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [60, 130], [0, 1], {...C, easing: Easing.inOut(Easing.cubic)});
  const fx = interpolate(t, [0, 1], [880, 470]);
  const fy = interpolate(t, [0, 1], [1220, 1070]) - Math.sin(t * Math.PI) * 220;
  return (
    <Scene
      dur={180}
      zoom={[1.04, 1.14]}
      art={
        <g>
          <Sky id="s10" stops={['#3e1b0e', '#94461f', '#df9550', '#f2c682']} sun={{x: 800, y: 1080, r: 110}} />
          <Dune y={1350} color="#6e3b1d" amp={38} seed={9} />
          <OldMan x={900} y={1640} s={1.0} />
          <Camel x={260} y={1640} s={1.15} rider="arm" />
          {f < 131 ? (
            <FlyingFalcon x={fx} y={fy} s={1.6} phase={f / 2.6} />
          ) : (
            <PerchedFalcon x={260 + 98 * 1.15} y={1640 - 432 * 1.15} s={1.15} />
          )}
          <Dune y={1630} color={SIL} amp={12} seed={10} />
        </g>
      }
    >
      <TextLayer top={300}>
        <Words text="وظل حمود يهتم بالطير…" start={8} per={7} size={62} />
        <Words text="لين جا راعيه… وأخذه" start={60} per={9} font={RUQAA} weight={700} size={116} color={GOLD} />
      </TextLayer>
    </Scene>
  );
};

// ١١ معشي الطير
const S11: React.FC = () => {
  const f = useCurrentFrame();
  const dark = interpolate(f, [25, 55], [0, 0.72], C);
  return (
    <Scene
      dur={SCENES[9]}
      zoom={[1.0, 1.1]}
      art={
        <g>
          <Sky id="s11" stops={['#3a180c', '#8e401d', '#d98a48', '#f0bd78']} sun={{x: 540, y: 1150, r: 130}} />
          <Dune y={1340} color="#6a381b" amp={36} seed={11} />
          <Tent x={420} y={1600} s={0.9} />
          <OldMan x={300} y={1630} s={1.1} />
          <FlyingFalcon x={interpolate(f, [0, 117], [950, 300])} y={interpolate(f, [0, 180], [800, 600])} s={1.0} phase={f / 2.4} />
          <Dune y={1630} color={SIL} amp={12} seed={12} />
          <Dust n={25} />
          <rect x={-300} y={-300} width={1680} height={2520} fill={INK} opacity={dark} />
        </g>
      }
    >
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -60}}>
          <Words text="ومن يومها… سمّاه أمير تبوك" start={9} per={11} size={62} />
          <Wipe start={72} dur={30}>
            <div
              style={{
                fontFamily: RUQAA,
                fontWeight: 700,
                fontSize: 200,
                color: GOLD,
                direction: 'rtl',
                textShadow: `${shadow}, 0 0 60px rgba(236,196,124,.45)`,
                padding: '0 30px',
              }}
            >
              معشي الطير
            </div>
          </Wipe>
          <Ornament start={98} width={600} />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

// ١٢ الختام: سلسلة منّا وفينا
const S12: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(f / 6);
  return (
    <Scene
      dur={SCENES[10]}
      zoom={[1.12, 1.0]}
      art={
        <g>
          <Sky id="s12" stops={['#2d1209', '#86391b', '#e08a45', '#f8cf8c']} sun={{x: 540, y: 1280, r: 200}} />
          <Dune y={1380} color="#5f3019" amp={40} seed={13} />
          <Tent x={420} y={1580} s={0.85} />
          <OldMan x={360} y={1600} s={0.9} />
          <FlyingFalcon x={interpolate(f, [0, 150], [900, 160])} y={interpolate(f, [0, 150], [1080, 900])} s={1.3} phase={f / 2.4} />
          <Dune y={1590} color={SIL} amp={10} seed={14} />
          <Dust n={30} />
        </g>
      }
    >
      <TextLayer top={260}>
        <Words text="وهذي سلسلة قصص" start={7} per={11} size={66} />
        <Words text="منّا وفينا" start={46} per={12} font={RUQAA} weight={700} size={160} color={GOLD} />
        <Ornament start={66} />
        <div style={{transform: `scale(${f > 100 ? pulse : 1})`, marginTop: 30}}>
          <Words text="لا تنسوا المتابعة" start={80} per={10} size={64} />
        </div>
      </TextLayer>
    </Scene>
  );
};

// ===== الطبقات العامة: ملمس الورق + إطار الحكاية =====
const PaperFrame: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', mixBlendMode: 'multiply', opacity: 0.22}}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={3} seed={4} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.15  0 0 0 1.2 -0.25" />
      </filter>
      <rect width={1080} height={1920} filter="url(#grain)" />
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(18,8,3,.75) 100%)'}} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <rect x={38} y={38} width={1004} height={1844} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={0.55} />
      <rect x={52} y={52} width={976} height={1816} fill="none" stroke={GOLD} strokeWidth={1} opacity={0.4} />
      {[
        [38, 38],
        [1042, 38],
        [38, 1882],
        [1042, 1882],
      ].map(([x, y], i) => (
        <rect key={i} x={x - 10} y={y - 10} width={20} height={20} transform={`rotate(45 ${x} ${y})`} fill={GOLD} opacity={0.75} />
      ))}
    </svg>
  </AbsoluteFill>
);

const LIST = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S11, S12];

export const Story: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: INK}}>
    {LIST.map((Comp, i) => (
      <Sequence key={i} from={STARTS[i]} durationInFrames={SCENES[i]}>
        <Comp />
      </Sequence>
    ))}
    <PaperFrame />
    <Audio src={staticFile('voice.m4a')} />
  </AbsoluteFill>
);
