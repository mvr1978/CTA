import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/800.css";
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Img,
  OffthreadVideo,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Brand tokens taken from the Queen2Be Academy course card
const CREAM = "#F1ECE6";
const BURGUNDY = "#7B1C2E";
const INK = "#2A2321";
const FONT = "Montserrat, sans-serif";

const FPS = 30;
const W = 1080;
const H = 1920;
const TOP_H = Math.round(H * 0.55); // 1056px video area
const s = (sec: number) => Math.round(sec * FPS);

// Card timeline (seconds). Card 1 covers the 12.8s voiceover.
const CARD1 = { from: 0, to: 13 };
const CARD2 = { from: 13, to: 21 };
const CARD3 = { from: 21, to: 30 };
const TOTAL_SEC = 30;

// Subtitle phrases, timed to pauses detected in voiceover.mp3 (take 1, 12.8s)
const SUBS = [
  { from: 0.0, to: 1.6, text: "Hi, I'm Victoria." },
  { from: 1.7, to: 5.6, text: "5 years teaching Russian manicure & podo-pedicure." },
  { from: 5.8, to: 10.4, text: "Dozens of my students started a new career — and a new chapter in life." },
  { from: 10.7, to: 12.9, text: "This course is where it begins." },
];

type Props = {
  clips: { file: string; sec: number }[]; // files inside public/clips, played in order
  voiceover: string | null; // file inside public/
};

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Top: footage ----------
const Footage: React.FC<{ clips: Props["clips"] }> = ({ clips }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  if (clips.length === 0) {
    // Fallback until the Drive clips are added: slow push-in on the course photo
    return (
      <Img
        src={staticFile("nails.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: interpolate(frame, [0, durationInFrames], [1.05, 1.25], clamp),
        }}
      />
    );
  }

  let start = 0;
  return (
    <>
      {clips.map((c) => {
        const from = start;
        start += s(c.sec);
        return (
        <Sequence key={c.file} from={from} durationInFrames={s(c.sec)}>
          <OffthreadVideo
            src={staticFile(`clips/${c.file}`)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Sequence>
        );
      })}
    </>
  );
};

const Subtitle: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cur = SUBS.find((x) => t >= x.from && t < x.to);
  if (!cur) return null;
  const local = frame - s(cur.from);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        bottom: 56,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "rgba(42,35,33,0.82)",
          color: "white",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 44,
          lineHeight: 1.25,
          padding: "18px 28px",
          borderRadius: 18,
          textAlign: "center",
          opacity: interpolate(local, [0, 6], [0, 1], clamp),
          translate: interpolate(local, [0, 8], ["0px 16px", "0px 0px"], { ...clamp, easing: ease }),
        }}
      >
        {cur.text}
      </div>
    </div>
  );
};

// ---------- Bottom: cards ----------
const Kicker: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 34, letterSpacing: 4, color: BURGUNDY }}>
    {children}
    <div style={{ width: 150, height: 5, background: BURGUNDY, marginTop: 14 }} />
  </div>
);

// Staggered entrance for a card line
const useIn = (delay: number) => {
  const frame = useCurrentFrame();
  return {
    opacity: interpolate(frame, [delay, delay + 10], [0, 1], clamp),
    translate: interpolate(frame, [delay, delay + 14], ["0px 40px", "0px 0px"], { ...clamp, easing: ease }),
  };
};

// Card exit: fade + slide up in the last 8 frames
const CardShell: React.FC<{ len: number; children: React.ReactNode; last?: boolean }> = ({ len, children, last }) => {
  const frame = useCurrentFrame();
  const out = last ? 1 : interpolate(frame, [len - 8, len], [1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        padding: "70px 80px 100px",
        display: "flex",
        flexDirection: "column",
        gap: 34,
        opacity: out,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Row: React.FC<{ delay: number; children: React.ReactNode }> = ({ delay, children }) => (
  <div
    style={{
      ...useIn(delay),
      fontFamily: FONT,
      fontWeight: 500,
      fontSize: 50,
      color: INK,
      display: "flex",
      alignItems: "center",
      gap: 24,
    }}
  >
    <div style={{ width: 16, height: 16, borderRadius: 8, background: BURGUNDY, flexShrink: 0 }} />
    {children}
  </div>
);

const Card1: React.FC = () => {
  const len = s(CARD1.to - CARD1.from);
  return (
    <CardShell len={len}>
      <Kicker>QUEEN2BE ACADEMY</Kicker>
      <div style={{ ...useIn(6), fontFamily: FONT, fontWeight: 800, fontSize: 104, color: INK, lineHeight: 1.05 }}>
        Top instructor
      </div>
      <Row delay={30}>5 years of teaching</Row>
      <Row delay={60}>Russian manicure</Row>
      <Row delay={80}>Podo-pedicure</Row>
    </CardShell>
  );
};

const Card2: React.FC = () => {
  const len = s(CARD2.to - CARD2.from);
  return (
    <CardShell len={len}>
      <Kicker>COURSE · BEGINNER</Kicker>
      <div style={{ ...useIn(4), fontFamily: FONT, fontWeight: 800, fontSize: 84, color: INK, lineHeight: 1.05 }}>
        Basic Russian Manicure
        <br />
        <span style={{ color: BURGUNDY }}>+ Gel Polish</span>
      </div>
      <Row delay={24}>3 days · semi-private</Row>
      <Row delay={44}>Small group</Row>
      <Row delay={64}>E-file, step by step</Row>
      <Row delay={84}>Gel close to the cuticle</Row>
    </CardShell>
  );
};

const Card3: React.FC = () => {
  const frame = useCurrentFrame();
  const len = s(CARD3.to - CARD3.from);
  return (
    <CardShell len={len} last>
      <Kicker>EARLY REGISTRATION</Kicker>
      <div style={{ display: "flex", alignItems: "baseline", gap: 36, ...useIn(4) }}>
        <div style={{ position: "relative", fontFamily: FONT, fontWeight: 600, fontSize: 64, color: "#9A8F8A" }}>
          $1,300
          <div
            style={{
              position: "absolute",
              left: -6,
              top: "52%",
              height: 7,
              background: BURGUNDY,
              width: interpolate(frame, [18, 32], [0, 1], { ...clamp, easing: ease }) * 100 + 8 + "%",
            }}
          />
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 150,
            color: BURGUNDY,
            lineHeight: 1,
            opacity: interpolate(frame, [30, 40], [0, 1], clamp),
            scale: interpolate(frame, [30, 46], [0.7, 1], {
              ...clamp,
              easing: Easing.spring({ damping: 12 }),
              output: "perceptual-scale",
            }),
          }}
        >
          $1,100
        </div>
      </div>
      <div style={{ ...useIn(50), display: "flex" }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 48,
            color: BURGUNDY,
            border: `4px solid ${BURGUNDY}`,
            borderRadius: 60,
            padding: "10px 34px",
          }}
        >
          Save $200
        </div>
      </div>
      <div style={{ ...useIn(68), fontFamily: FONT, fontWeight: 600, fontSize: 50, color: INK }}>
        Register before November 9
      </div>
      <div
        style={{
          ...useIn(90),
          marginTop: "auto",
          background: BURGUNDY,
          borderRadius: 28,
          padding: "34px 40px",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 52,
          color: "white",
          textAlign: "center",
          scale: interpolate(frame % 40, [0, 20, 40], [1, 1.03, 1]) * 1,
        }}
      >
        DM <span style={{ fontWeight: 800, letterSpacing: 3 }}>COURSE</span> to reserve
      </div>
    </CardShell>
  );
};

export const Reel: React.FC<Props> = ({ clips, voiceover }) => {
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      {voiceover ? <Audio src={staticFile(voiceover)} /> : null}

      <div style={{ position: "absolute", top: 0, left: 0, width: W, height: TOP_H, overflow: "hidden" }}>
        <Footage clips={clips} />
        <Subtitle />
      </div>

      <div style={{ position: "absolute", top: TOP_H, left: 0, width: W, height: H - TOP_H }}>
        <Sequence from={s(CARD1.from)} durationInFrames={s(CARD1.to - CARD1.from)}>
          <Card1 />
        </Sequence>
        <Sequence from={s(CARD2.from)} durationInFrames={s(CARD2.to - CARD2.from)}>
          <Card2 />
        </Sequence>
        <Sequence from={s(CARD3.from)} durationInFrames={s(CARD3.to - CARD3.from)}>
          <Card3 />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="Queen2beReel"
      component={Reel}
      durationInFrames={s(TOTAL_SEC)}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{
        // 0–13s Victoria teaching, 13–21s technique close-ups, 21–30s finished results
        clips: [
          { file: "01_0142.mp4", sec: 4.5 },
          { file: "02_0170.mp4", sec: 4.5 },
          { file: "03_0140.mp4", sec: 4 },
          { file: "04_0145.mp4", sec: 4 },
          { file: "05_1078.mp4", sec: 4 },
          { file: "06_2417.mp4", sec: 4.5 },
          { file: "07_2824.mp4", sec: 4.5 },
        ],
        voiceover: "voiceover.mp3" as string | null,
      }}
    />
  );
};
