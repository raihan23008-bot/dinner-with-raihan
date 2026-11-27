import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowDown,
  CalendarDays,
  Clock,
  Heart,
  MapPin,
  Music,
  Pause,
  Play,
  Shirt,
  Sparkles,
  Wine,
} from "lucide-react";

/**
 * INVITATION DINNER WEBSITE
 * Cara edit cepat: semua info ada di CONFIG dan STORY di bawah ini.
 * Foto ada di public/images/us-1.jpg ... us-4.jpg
 * Musik ada di public/audio/song.mp3
 */

const CONFIG = {
  host: "Raihan Adani",
  guest: "Lovy",
  confessDate: "2025-02-22",
  jadianDate: "2025-10-06",
  dinnerDate: "2026-11-28",
  dinnerTime: "19.00",
  dinnerDateTimeISO: "2026-11-28T19:00:00+07:00",
  venue: "Sudut Rasa - Sudut Pandang",
  city: "Bandung",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sudut+Rasa+Sudut+Pandang+Bandung",
  dressCode: "Formal · Black & White",
  whatsappNumber: "6287726446793", // Format: 62xxxxxxxxxx
  musicSrc: "./audio/song.mp3",
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseDate(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
function formatDateID(s, withDay = false) {
  const dt = parseDate(s);
  const base = `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
  return withDay ? `${DAYS[dt.getUTCDay()]}, ${base}` : base;
}
function shortDate(s) {
  const dt = parseDate(s);
  return `${String(dt.getUTCDate()).padStart(2, "0")}.${String(dt.getUTCMonth() + 1).padStart(2, "0")}.${dt.getUTCFullYear()}`;
}
function daysBetween(a, b) {
  return Math.round((parseDate(b) - parseDate(a)) / 86400000);
}

const PDKT_DAYS = daysBetween(CONFIG.confessDate, CONFIG.jadianDate);
const STORY_DAYS = daysBetween(CONFIG.confessDate, CONFIG.dinnerDate);

const STORY = [
  {
    chapter: "Chapter 01",
    date: "Bandros 2025",
    title: "Same Team: Event Division",
    text: "It started simple. We were both staff in the event division at Bandros Gamaban 2025: meetings, briefings, rundowns, running around together. Somewhere along the way, I noticed I kept looking for you at every meeting.",
    equation: "P(meet) = 1 / event_division",
  },
  {
    chapter: "Chapter 02",
    date: "22.02.2025",
    title: "The Big Day & a Chocolate Bar",
    text: "Main event day. Tired, crowded, chaotic, but I had a chocolate bar ready for you. You were surprised, and honestly, my heart was pounding the whole time I handed it to you.",
    equation: "gift = chocolate + courage",
  },
  {
    chapter: "Chapter 04",
    date: `${PDKT_DAYS} days`,
    title: "Getting to Know You",
    text: "Then came the getting-to-know-you phase. Late-night chats, learning your little habits, laughing together, and a few confusing moments along the way. Lots of ups and downs, but it was fun.",
    equation: "knowing(you) += 1  // every day",
  },
  {
    chapter: "Chapter 07",
    date: shortDate(CONFIG.dinnerDate),
    title: "And Now, One Dinner",
    text: "From the event division all the way to here, it's been quite a story. So I want to celebrate it properly: dressed up, good food, easy conversation, and all our memories, together with you.",
    equation: "tonight = dinner(you, me)",
  },
];

const CHAT = [
  {
    from: "me",
    text: "Hai Lovyy, ini Raihan. Awalnya sebenernya ketemu kamu masih baru-baru ini saat kepanitiaan Bandros dan sejak itu aku merasa tertarik sama kamu, since kedepannya tidak ada Bandros lagi and I think I'm going to regret it if I don't give it a try. So, I want to let you know that I'm interested in you in a way I can't even imagine, If you happen to be single and interested in getting to know each other better, please let me know, I would be grateful for the opportunity to get to know you better. Anyway, no pressure yaa, feel free juga untuk tidak membalas chat ini! 🙌🏻",
  },
  {
    from: "her",
    text: "haloo kang rehann, HAHAHAH sebelumnya aku mau bilang makasii bangett buat coklatnya, jujur didn expect beneran bakal dikasih.. jadi rada kaget cedikit😁TAPI makasih for being honest abt ur feelings for me🫠AKU BINGUNG HARUS JAWAB APA maaf ya rada buntu😓tapi if u want to get to know each other, i’ll go ahead. I hope there is no pressure, okay??🕺🏻",
  },
];

const GALLERY = [
  { src: "./images/us-1.jpg", caption: "flowers, smiles, and you" },
  { src: "./images/us-2.jpg", caption: "call me, maybe? 🤙" },
  { src: "./images/us-3.jpg", caption: "my favorite frame" },
  { src: "./images/us-4.jpg", caption: "thinking about the same thing" },
];

const RSVP_YES = [
  {
    label: "Accept policy ✓",
    note: "See you at 7 PM",
    message: `Hi Raihan! I accept the Dinner Assurance Policy 📜 See you on ${formatDateID(CONFIG.dinnerDate, true)} at 7 PM at ${CONFIG.venue} 🖤🤍`,
  },
  {
    label: "Accept + dessert rider 🍰",
    note: "Extra coverage",
    message: "Hi Raihan, I accept the policy WITH the dessert rider 🍰 See you at 7 PM!",
  },
];

const NO_LABELS = ["Decline", "Are you sure?", "Recalculate 🤨", "Claim denied", "Error: P(No) ≈ 0", "Fine, I accept 🙄"];
const NO_FINAL_MESSAGE = "Okay okay, I tried to decline but the probability wouldn't let me 😤 Policy accepted, I'll come!";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } };

function cn(...c) {
  return c.filter(Boolean).join(" ");
}
function waLink(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ---------- dot-matrix text, same idea as the HBD intro ---------- */

const DOT_FONT = {
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  "<": ["00001", "00010", "00100", "01000", "00100", "00010", "00001"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};

function createDotTextPoints(text, width, height, padX, padY) {
  const raw = [];
  let cursor = 0;
  text.toUpperCase().split("").forEach((char, li) => {
    const glyph = DOT_FONT[char] || DOT_FONT[" "];
    glyph.forEach((row, ri) =>
      row.split("").forEach((px, ci) => {
        if (px === "1") raw.push({ char, li, ri, ci, x: cursor + ci, y: ri });
      })
    );
    cursor += glyph[0].length + (char === " " ? 2 : 1);
  });
  const minX = Math.min(...raw.map((p) => p.x));
  const maxX = Math.max(...raw.map((p) => p.x));
  const maxY = Math.max(...raw.map((p) => p.y));
  const scale = Math.min((width - padX * 2) / (maxX - minX), (height - padY * 2) / maxY);
  const offX = (width - (maxX - minX) * scale) / 2 - minX * scale;
  const offY = (height - maxY * scale) / 2;
  return raw.map((p, i) => ({
    id: `${p.li}-${p.ri}-${p.ci}-${i}`,
    x: offX + p.x * scale,
    y: offY + p.y * scale,
    delay: p.li * 0.16 + p.ri * 0.018 + p.ci * 0.008,
    tone: (p.li + p.ri + p.ci) % 3,
    isHeart: p.char === "<" || p.char === "3",
  }));
}

/* ---------- intro: notebook that plots DINNER <3 ---------- */

function BootScreen({ onOpen }) {
  const message = "DINNER <3";
  const [line, setLine] = useState(0);
  const points = useMemo(() => createDotTextPoints(message, 560, 205, 28, 36), []);
  const lines = useMemo(
    () => [
      "import dinner as dn",
      "import matplotlib.pyplot as plt",
      "from bandros_2025 import divisi_acara, coklat, chat",
      `host  = dn.gentleman('${CONFIG.host}')`,
      `guest = dn.lady('${CONFIG.guest}', status='the only guest')`,
      `venue = '${CONFIG.venue}, ${CONFIG.city}'`,
      `when  = dn.datetime('${CONFIG.dinnerDate} ${CONFIG.dinnerTime.replace(".", ":")}')`,
      "dress_code = ('black', 'white')  # formal",
      `x, y = dn.dot_matrix('${message}')`,
      "plt.scatter(x, y, s=72, c='white'); plt.show()  # hopefully no typos",
    ],
    []
  );
  const done = line >= lines.length;

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setLine((l) => l + 1), line === 0 ? 500 : 330);
    return () => clearTimeout(t);
  }, [line, done]);

  return (
    <motion.div
      exit={{ y: "-100%", opacity: 0.9 }}
      transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#f4f4f2] px-3 py-6 sm:px-4"
    >
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.05)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <motion.div
        initial={{ y: 28, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-black/10 bg-[#0b0b0b] shadow-2xl shadow-black/30"
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-5 py-4">
          <span className="h-3 w-3 rounded-full bg-white/80" />
          <span className="h-3 w-3 rounded-full bg-white/45" />
          <span className="h-3 w-3 rounded-full bg-white/20" />
          <span className="ml-3 font-mono text-xs text-white/45">dinner_invitation.ipynb</span>
        </div>
        <div className="p-4 font-mono text-[11px] sm:p-6 sm:text-sm">
          <p className="mb-4 text-white/50"># preparing one special evening for {CONFIG.guest}</p>
          <div className="grid gap-1.5 sm:gap-2">
            {lines.slice(0, line).map((code, i) => (
              <motion.div key={code} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex gap-3">
                <span className="w-[3.4rem] shrink-0 select-none whitespace-nowrap text-white/25 sm:w-16">In [{i + 1}]:</span>
                <span className="break-words text-white/90">{code}</span>
              </motion.div>
            ))}
            {!done && <span className="ml-[4.15rem] inline-block h-4 w-2 animate-pulse bg-white/70 sm:ml-[4.75rem]" />}
          </div>

          {done && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="mt-5">
              <div className="mb-3 h-px bg-white/10" />
              <p className="mb-3 text-white/60">Out [{lines.length}]: invitation scatter plot</p>
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black p-2">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[size:24px_24px]" />
                <svg viewBox="0 0 560 205" className="relative h-[150px] w-full sm:h-[200px]">
                  <line x1="20" y1="180" x2="540" y2="180" stroke="rgba(255,255,255,0.25)" />
                  <line x1="20" y1="24" x2="20" y2="180" stroke="rgba(255,255,255,0.25)" />
                  {points.map((p, i) => (
                    <motion.circle
                      key={p.id}
                      cx={p.x}
                      cy={p.y}
                      r="4.4"
                      fill={p.isHeart ? "#e11d48" : p.tone === 0 ? "#ffffff" : p.tone === 1 ? "#d4d4d4" : "#a3a3a3"}
                      initial={{ opacity: 0, scale: 0, x: Math.sin(i * 0.67) * 38, y: 56 + Math.cos(i * 0.47) * 18 }}
                      animate={{ opacity: 1, scale: [0, 1.3, 1], x: 0, y: 0 }}
                      transition={{ duration: 0.6, delay: p.delay, ease: "easeOut" }}
                    />
                  ))}
                  <motion.rect
                    y="22"
                    width="44"
                    height="160"
                    rx="14"
                    fill="rgba(255,255,255,0.06)"
                    stroke="rgba(255,255,255,0.12)"
                    animate={{ x: [20, 496, 20] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                </svg>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-white/60">Status: invitation for {CONFIG.guest} is ready 🖤🤍</p>
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.6 }}
                  onClick={onOpen}
                  className="rounded-full bg-white px-6 py-3 font-sans text-sm font-semibold text-black shadow-lg shadow-white/10 transition hover:-translate-y-0.5"
                >
                  Open the invitation →
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- small pieces ---------- */

function ProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return <motion.div className="fixed left-0 top-0 z-50 h-[2px] w-full origin-left bg-white mix-blend-difference" style={{ scaleX }} />;
}

function MusicButton({ playing, onToggle }) {
  return (
    <button
      onClick={onToggle}
      aria-label={playing ? "Pause music" : "Play music"}
      className="fixed bottom-5 right-5 z-[90] flex items-center gap-2 rounded-full border border-white/20 bg-black/80 px-4 py-3 text-sm font-medium text-white shadow-xl backdrop-blur transition hover:bg-black"
    >
      {playing ? <Pause size={15} /> : <Play size={15} />}
      <span className="hidden sm:inline">{playing ? "Pause music" : "Play music"}</span>
      <Music size={14} className={playing ? "animate-pulse" : "opacity-60"} />
    </button>
  );
}

function Nav() {
  const items = [
    ["hero", "Invitation"],
    ["story", "Story"],
    ["chat", "The Chat"],
    ["retry", "Attempt #2"],
    ["gallery", "Photos"],
    ["details", "Details"],
    ["rsvp", "RSVP"],
  ];
  return (
    <nav className="fixed left-1/2 top-5 z-40 hidden -translate-x-1/2 rounded-full border border-white/15 bg-black/70 px-2 py-1.5 backdrop-blur lg:block">
      <div className="flex gap-1">
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="rounded-full px-3 py-1.5 text-xs text-white/70 transition hover:bg-white hover:text-black">
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function Eyebrow({ children, dark = true }) {
  return <p className={cn("mb-4 font-mono text-[11px] uppercase tracking-[0.35em]", dark ? "text-white/50" : "text-black/45")}>{children}</p>;
}

function Ornament({ dark = true }) {
  const c = dark ? "bg-white/30" : "bg-black/25";
  return (
    <div className="my-6 flex items-center justify-center gap-3">
      <span className={cn("h-px w-16", c)} />
      <Heart size={12} className={dark ? "text-white/60" : "text-black/50"} />
      <span className={cn("h-px w-16", c)} />
    </div>
  );
}

function ParametricHeart({ className = "" }) {
  const path = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 360; i++) {
      const t = (i / 360) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      pts.push(`${i ? "L" : "M"} ${(120 + x * 5.6).toFixed(2)} ${(108 - y * 5.6).toFixed(2)}`);
    }
    return pts.join(" ");
  }, []);
  return (
    <svg viewBox="0 0 240 210" className={className} role="img" aria-label="Parametric heart">
      <motion.path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.4, ease: "easeInOut" }}
      />
    </svg>
  );
}

/* ---------- sections ---------- */

function useTypoTitle(start) {
  const typo = "Would you dinner me?";
  const keep = "Would you dinner ";
  const fixed = "Would you dinner with me?";
  const steps = useMemo(() => {
    const out = [];
    for (let i = 1; i <= typo.length; i++) out.push([typo.slice(0, i), i === typo.length ? 1100 : 75]);
    for (let i = typo.length - 1; i >= keep.length; i--) out.push([typo.slice(0, i), i === keep.length ? 380 : 120]);
    for (let i = keep.length + 1; i <= fixed.length; i++) out.push([fixed.slice(0, i), 85]);
    return out;
  }, []);
  const [step, setStep] = useState(-1);
  useEffect(() => {
    if (!start) return;
    if (step >= steps.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), step < 0 ? 700 : steps[step][1]);
    return () => clearTimeout(t);
  }, [start, step, steps]);
  const text = step < 0 ? "" : steps[step][0];
  return { head: text.slice(0, keep.length), tail: text.slice(keep.length), done: step === steps.length - 1 };
}

function Hero({ start }) {
  const { head, tail, done } = useTypoTitle(start);
  return (
    <section id="hero" className="grain relative flex min-h-screen items-center overflow-hidden bg-[#0a0a0a] px-5 py-24 sm:px-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_30%,rgba(255,255,255,0.08),transparent_45%)]" />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div variants={stagger} initial="hidden" animate="visible" className="text-center lg:text-left">
          <motion.p variants={fadeUp} className="font-mono text-[11px] uppercase tracking-[0.4em] text-white/50">
            Hi {CONFIG.guest}, it's {CONFIG.host.split(" ")[0]} 👋🏻
          </motion.p>
          <h1 className="mt-6 min-h-[2.2em] font-serif text-5xl font-medium leading-[1.05] sm:min-h-[3.2em] sm:text-7xl lg:min-h-[2.2em] lg:text-[5.4rem]">
            <span>{head}</span>
            <span className="italic text-white/85">{tail}</span>
            <span className={cn("ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] bg-white", done ? "animate-pulse" : "")} />
          </h1>
          <AnimatePresence>
            {done && (
              <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 font-mono text-xs text-white/45">
                *with me. sorry, typo. I'm a little nervous 😅
              </motion.p>
            )}
          </AnimatePresence>
          <motion.p variants={fadeUp} className="mx-auto mt-8 max-w-xl text-lg font-light leading-8 text-white/70 lg:mx-0">
            I'd love to take you out for dinner. Dress up nicely, because it's a special night: a celebration of our story, from Bandros all the way to now.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 font-mono text-xs uppercase tracking-[0.2em] text-white/60 lg:justify-start">
            <span>{formatDateID(CONFIG.dinnerDate, true)}</span>
            <span>7:00 PM WIB</span>
            <span>{CONFIG.city}</span>
          </motion.div>
          <motion.a
            variants={fadeUp}
            href="#story"
            className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm transition hover:bg-white hover:text-black"
          >
            Read our story first <ArrowDown size={15} />
          </motion.a>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.3 }} className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-2 rounded-[2.3rem] border border-white/15 sm:-inset-4 sm:rounded-[2.5rem]" />
          <div className="relative overflow-hidden rounded-[2rem] bg-white p-3 pb-14 shadow-2xl shadow-black">
            <img src={GALLERY[2].src} alt="Raihan dan Lovy" className="aspect-[4/5] w-full rounded-[1.4rem] object-cover object-[45%_center] grayscale" />
            <p className="absolute bottom-4 left-0 right-0 text-center font-serif text-xl italic text-black/80">Raihan &amp; {CONFIG.guest}</p>
          </div>
          <ParametricHeart className="absolute -bottom-10 -left-10 h-28 w-32 text-white/60 sm:-left-16" />
        </motion.div>
      </div>
    </section>
  );
}

function ChapterRow({ s, i }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative grid gap-4 pl-12 md:grid-cols-2 md:gap-16 md:pl-0"
    >
      <span className="absolute left-4 top-2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-black bg-[#f4f4f2] md:left-1/2" />
      <div className={cn(i % 2 ? "md:order-2 md:text-left" : "md:text-right")}>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-black/45">{s.chapter}</p>
        <p className="mt-2 font-serif text-5xl font-medium sm:text-6xl">{s.date}</p>
        <p className="mt-3 inline-block rounded-full bg-black px-3 py-1 font-mono text-[11px] text-white">{s.equation}</p>
      </div>
      <div className={cn(i % 2 ? "md:order-1 md:text-right" : "")}>
        <h3 className="font-serif text-3xl italic">{s.title}</h3>
        <p className="mt-3 text-base leading-8 text-black/70">{s.text}</p>
      </div>
    </motion.div>
  );
}

function StoryPart({ id, items, offset = 0, header = false, className = "" }) {
  return (
    <section id={id} className={cn("relative bg-[#f4f4f2] px-5 text-black sm:px-10", className)}>
      <div className="mx-auto max-w-5xl">
        {header && (
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }} className="mb-14 text-center">
            <Eyebrow dark={false}>storyboard · {STORY_DAYS} days and counting</Eyebrow>
            <h2 className="font-serif text-4xl font-medium sm:text-6xl">How It All Started</h2>
            <Ornament dark={false} />
          </motion.div>
        )}
        <div className="relative">
          <div className="absolute bottom-0 left-4 top-0 w-px bg-black/15 md:left-1/2" />
          <div className="space-y-14 md:space-y-20">
            {items.map((s, i) => (
              <ChapterRow key={s.title} s={s} i={i + offset} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ChatSection() {
  return (
    <section id="chat" className="relative bg-[#f4f4f2] px-5 py-24 text-black sm:px-10 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }} className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-black/45">Chapter 03 · 22.02.2025, that night</p>
          <h2 className="mt-3 font-serif text-4xl font-medium sm:text-6xl">The Message That Started It All</h2>
          <p className="mx-auto mt-5 max-w-xl leading-8 text-black/60">
            Bandros was over, and I knew I'd regret it if I didn't try. So that night, I hit send. Here it is, exactly as it was:
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8 }}
          className="mx-auto mt-12 max-w-2xl overflow-hidden rounded-[2rem] border border-black/10 bg-white shadow-2xl shadow-black/10"
        >
          <div className="flex items-center gap-3 border-b border-black/10 bg-black px-5 py-4 text-white">
            <img src={GALLERY[0].src} alt="" className="h-10 w-10 rounded-full object-cover object-[70%_30%] grayscale" />
            <div>
              <p className="text-sm font-semibold">Lovy</p>
              <p className="text-xs text-white/50">Bandros Gamaban 2025 · Event Division</p>
            </div>
          </div>
          <div className="space-y-5 bg-[radial-gradient(rgba(0,0,0,0.06)_1px,transparent_1px)] bg-[size:16px_16px] p-4 sm:p-7">
            <p className="mx-auto w-fit rounded-full bg-black/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-black/50">Saturday, February 22, 2025</p>
            {CHAT.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: i ? 0.5 : 0.1 }}
                className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-3xl px-5 py-4 text-[15px] leading-7 shadow-sm sm:max-w-[80%]",
                    m.from === "me" ? "rounded-br-md bg-black text-white" : "rounded-bl-md border border-black/10 bg-[#f4f4f2] text-black"
                  )}
                >
                  <p className={cn("mb-1 font-mono text-[10px] uppercase tracking-[0.2em]", m.from === "me" ? "text-white/45" : "text-black/40")}>
                    {m.from === "me" ? "Raihan" : "Lovy"}
                  </p>
                  {m.text}
                  {m.from === "me" && <p className="mt-1 text-right text-[11px] text-white/45">✓✓</p>}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
        <p className="mt-6 text-center font-serif text-xl italic text-black/60">“tapi if u want to get to know each other, i’ll go ahead.” And that's where it all began.</p>
      </div>
    </section>
  );
}

function RetrySection() {
  const lines = [
    { t: ">>> attempt = 1", c: "text-white/60" },
    { t: ">>> raihan.nembak(lovy)", c: "text-white" },
    { t: "Response: rejected ✗", c: "text-white/45 line-through decoration-white/40" },
    { t: ">>> # deep breath, don't give up yet", c: "text-white/35" },
    { t: ">>> attempt += 1", c: "text-white/60" },
    { t: ">>> raihan.nembak(lovy)  # 06.10.2025", c: "text-white" },
    { t: "Response: accepted ✓", c: "text-[#fb7185]" },
    { t: ">>> X  # trials until first success, X ~ Geometric(p)", c: "text-white/35" },
    { t: "2", c: "text-white" },
  ];
  return (
    <section id="retry" className="grain relative overflow-hidden bg-[#0a0a0a] px-5 py-24 sm:px-10 sm:py-32">
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1fr]">
        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }}>
          <motion.p variants={fadeUp} className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
            Chapter 05 – 06
          </motion.p>
          <motion.h2 variants={fadeUp} className="mt-3 font-serif text-4xl font-medium leading-tight sm:text-6xl">
            Rejected once? <span className="italic text-white/70">Try again.</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-6 text-lg font-light leading-8 text-white/70">
            First attempt: rejected, haha. Sad? A little. But it didn't feel finished yet, so I stuck around and tried one more time. And that second try turned out to be one
            of the best decisions I've ever made.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/15 p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/45">Attempt #1</p>
              <p className="mt-2 font-serif text-3xl text-white/50 line-through">rejected</p>
            </div>
            <div className="rounded-2xl bg-white p-5 text-black">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-black/45">Attempt #2 · 06.10.2025</p>
              <p className="mt-2 font-serif text-3xl italic">accepted ♡</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="overflow-hidden rounded-[1.6rem] border border-white/10 bg-black"
        >
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-white/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="ml-2 font-mono text-[11px] text-white/40">nembak.py</span>
          </div>
          <div className="space-y-2.5 p-5 font-mono text-[13px] sm:p-7 sm:text-sm">
            {lines.map((l, i) => (
              <motion.p
                key={l.t}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + i * 0.45 }}
                className={cn("break-words", l.c)}
              >
                {l.t}
              </motion.p>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}


function GalleryCard({ item, i }) {
  const [color, setColor] = useState(false);
  return (
    <motion.figure
      variants={fadeUp}
      onClick={() => setColor((c) => !c)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setColor(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setColor(false)}
      className={cn("cursor-pointer rounded-[1.6rem] bg-white p-2.5 pb-0 shadow-xl shadow-black/10", i % 2 ? "md:translate-y-12 md:rotate-1" : "md:-rotate-1")}
    >
      <div className="safari-clip overflow-hidden rounded-[1.2rem]">
        <img
          src={item.src}
          alt={item.caption}
          loading="lazy"
          className={cn("aspect-[3/2] w-full object-cover transition duration-700", color ? "scale-[1.03] grayscale-0" : "grayscale")}
        />
      </div>
      <figcaption className="py-4 text-center font-serif text-lg italic text-black/70">{item.caption}</figcaption>
    </motion.figure>
  );
}

function Gallery() {
  return (
    <section id="gallery" className="bg-[#f4f4f2] px-5 py-24 text-black sm:px-10 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }} className="text-center">
          <Eyebrow dark={false}>photo booth · black &amp; white</Eyebrow>
          <h2 className="font-serif text-4xl font-medium sm:text-6xl">Frames of Us</h2>
          <p className="mt-4 text-sm text-black/50">Tap a photo to bring its colors back ✨</p>
          <Ornament dark={false} />
        </motion.div>
        <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} className="mt-8 grid gap-8 pb-12 md:grid-cols-2">
          {GALLERY.map((g, i) => (
            <GalleryCard key={g.src} item={g} i={i} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Countdown() {
  const target = useMemo(() => new Date(CONFIG.dinnerDateTimeISO).getTime(), []);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, target - now);
  const parts = [
    ["days", Math.floor(diff / 86400000)],
    ["hours", Math.floor(diff / 3600000) % 24],
    ["min", Math.floor(diff / 60000) % 60],
    ["sec", Math.floor(diff / 1000) % 60],
  ];
  if (diff === 0) return <p className="text-center font-serif text-3xl italic">It's tonight! See you soon 🖤</p>;
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4">
      {parts.map(([label, v]) => (
        <div key={label} className="rounded-2xl border border-white/15 px-2 py-4 text-center">
          <p className="font-serif text-4xl tabular-nums sm:text-5xl">{String(v).padStart(2, "0")}</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">{label}</p>
        </div>
      ))}
    </div>
  );
}

function Details() {
  const rows = [
    { icon: CalendarDays, label: "Date", value: formatDateID(CONFIG.dinnerDate, true) },
    { icon: Clock, label: "Time", value: "7:00 PM (WIB)" },
    { icon: MapPin, label: "Venue", value: `${CONFIG.venue}, ${CONFIG.city}`, href: CONFIG.mapsUrl },
    { icon: Shirt, label: "Dress code", value: CONFIG.dressCode },
  ];
  return (
    <section id="details" className="grain relative overflow-hidden bg-[#0a0a0a] px-5 py-24 sm:px-10 sm:py-32">
      <div className="relative mx-auto max-w-4xl">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }} className="text-center">
          <Eyebrow>the details</Eyebrow>
          <h2 className="font-serif text-4xl font-medium sm:text-6xl">Save the Date</h2>
          <Ornament />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40, rotate: -1 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-8 overflow-hidden rounded-[2rem] bg-[#f4f4f2] text-black shadow-2xl shadow-black md:grid md:grid-cols-[1fr_auto_220px]"
        >
          <div className="p-7 sm:p-10">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-black/50">
              <Wine size={14} /> Admit one · {CONFIG.guest}
            </div>
            <p className="mt-4 font-serif text-3xl italic sm:text-4xl">Dinner with {CONFIG.host}</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {rows.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex gap-3">
                  <Icon size={18} className="mt-1 shrink-0 text-black/60" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-black/45">{label}</p>
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer" className="font-medium underline decoration-black/30 underline-offset-4 hover:decoration-black">
                        {value}
                      </a>
                    ) : (
                      <p className="font-medium">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative hidden w-px border-l-2 border-dashed border-black/20 md:block">
            <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-[#0a0a0a]" />
            <span className="absolute -bottom-4 -left-4 h-8 w-8 rounded-full bg-[#0a0a0a]" />
          </div>
          <div className="flex flex-col items-center justify-center gap-4 border-t-2 border-dashed border-black/20 bg-black p-7 text-white md:border-t-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/50">Dress code</p>
            <div className="flex gap-3">
              <span className="h-14 w-14 rounded-full border border-white/40 bg-black" />
              <span className="h-14 w-14 rounded-full bg-white" />
            </div>
            <p className="text-center font-serif text-lg italic">Formal, black &amp; white. Let's match.</p>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="mt-14">
          <p className="mb-4 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-white/50">see you in</p>
          <Countdown />
        </motion.div>
      </div>
    </section>
  );
}

function Letter() {
  return (
    <section id="letter" className="bg-[#f4f4f2] px-5 py-24 text-black sm:px-10 sm:py-32">
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        className="mx-auto max-w-2xl rounded-[2rem] border border-black/10 bg-white px-7 py-12 shadow-xl shadow-black/5 sm:px-14"
      >
        <motion.p variants={fadeUp} className="font-mono text-[11px] uppercase tracking-[0.3em] text-black/45">
          a little note
        </motion.p>
        <motion.p variants={fadeUp} className="mt-6 font-serif text-3xl italic">
          Hi {CONFIG.guest},
        </motion.p>
        <motion.div variants={fadeUp} className="mt-6 space-y-5 text-[17px] leading-8 text-black/75">
          <p>
            Funny how it all started, right? We were just two staff members in the event division. Then came a chocolate bar, a long message I was so nervous to send, the
            getting-to-know-you phase, one rejection, and one more try. Honestly, it could be a two-hour movie.
          </p>
          <p>
            I think all of that deserves to be celebrated. So I'd love to take you out to dinner. No need to overthink anything: just show up in black and white, enjoy some good
            food, and talk the way we always do.
          </p>
          <p>Thank you for being part of this story. I'll be waiting for you.</p>
        </motion.div>
        <motion.div variants={fadeUp} className="mt-10">
          <p className="text-black/50">Yours,</p>
          <p className="mt-1 font-serif text-3xl italic">{CONFIG.host}</p>
          <p className="mt-1 font-mono text-xs text-black/40">(the guy with the chocolate)</p>
        </motion.div>
      </motion.div>
    </section>
  );
}

function DecayChart({ n, done }) {
  const W = 300;
  const H = 120;
  const N = 6;
  const px = (i) => 24 + (i / (N - 1)) * (W - 40);
  const py = (v) => H - 20 - v * (H - 36) * 2;
  const pts = Array.from({ length: N }, (_, i) => [px(i), py(0.5 ** (i + 1))]);
  const cur = Math.min(n, N - 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-5 w-full" role="img" aria-label="P(No) decay chart">
      <line x1="24" y1={H - 20} x2={W - 10} y2={H - 20} stroke="rgba(255,255,255,0.25)" />
      <line x1="24" y1="8" x2="24" y2={H - 20} stroke="rgba(255,255,255,0.25)" />
      <text x="28" y="14" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="monospace">P(No)</text>
      <text x={W - 14} y={H - 6} textAnchor="end" fill="rgba(255,255,255,0.45)" fontSize="9" fontFamily="monospace">n</text>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeDasharray="3 3" />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === cur ? 5 : 2.5} fill={i === cur ? (done ? "#ffffff" : "#e11d48") : "rgba(255,255,255,0.5)"} />
      ))}
    </svg>
  );
}

function Rsvp() {
  const [tries, setTries] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const surrendered = tries >= NO_LABELS.length - 1;
  const pNo = surrendered ? 0 : 0.5 ** (tries + 1);
  const pYes = 1 - pNo;
  const policyNo = `DNR-${CONFIG.confessDate.slice(8, 10)}${CONFIG.confessDate.slice(5, 7)}-${CONFIG.jadianDate.slice(8, 10)}${CONFIG.jadianDate.slice(5, 7)}-${CONFIG.dinnerDate.slice(8, 10)}${CONFIG.dinnerDate.slice(5, 7)}`;

  const dodge = () => {
    if (surrendered) return;
    const next = tries + 1;
    setTries(next);
    if (next >= NO_LABELS.length - 1) {
      setPos({ x: 0, y: 0 });
    } else {
      const range = window.innerWidth < 640 ? 45 : Math.min(window.innerWidth, 700) / 3;
      setPos({ x: (Math.random() - 0.5) * 2 * range, y: (Math.random() - 0.5) * 120 });
    }
  };

  const policy = [
    ["Policyholder", CONFIG.guest],
    ["Issued by", CONFIG.host],
    ["Benefit", `One dinner at ${CONFIG.venue}, ${CONFIG.city}`],
    ["Effective", `${formatDateID(CONFIG.dinnerDate, true)}, 7:00 PM WIB`],
    ["Premium", "Rp0 (fully paid by the issuer)"],
    ["Dress code", "Formal, black & white"],
    ["Exclusions", "None. Bad moods are covered too."],
  ];

  return (
    <section id="rsvp" className="grain relative overflow-hidden bg-[#0a0a0a] px-5 pb-32 pt-24 sm:px-10 sm:pt-32">
      <div className="relative mx-auto max-w-5xl">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }} className="text-center">
          <Eyebrow>r.s.v.p · underwriting decision</Eyebrow>
          <h2 className="font-serif text-4xl font-medium sm:text-6xl">
            So, would you dinner <span className="italic">with</span> me?
          </h2>
          <p className="mx-auto mt-5 max-w-xl font-light leading-8 text-white/65">
            Before you answer, please review the policy and the risk model below. Your answer opens straight in WhatsApp.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={{ opacity: 0, y: 30, rotate: -0.6 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8 }}
            className="relative rounded-[1.6rem] bg-[#f4f4f2] p-6 text-black shadow-2xl shadow-black sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-black pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-black/50">Certificate of coverage</p>
                <p className="mt-1 font-serif text-3xl font-medium">Dinner Assurance Policy</p>
              </div>
              <p className="rounded-full border border-black px-3 py-1 font-mono text-[11px]">No. {policyNo}</p>
            </div>
            <dl className="mt-4 divide-y divide-black/10">
              {policy.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 text-sm sm:grid-cols-[9rem_1fr]">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-black/45">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex items-end justify-between gap-4">
              <p className="max-w-[16rem] text-xs leading-5 text-black/50">Valid for one evening, renewable at the policyholder's request. Signed with good intentions.</p>
              <p className="-rotate-6 rounded-lg border-2 border-[#e11d48] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#e11d48]">
                Pre-approved
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="rounded-[1.6rem] border border-white/15 bg-black p-6 font-mono sm:p-8"
          >
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/45">Risk model · live</p>
            {[
              ["P(Yes)", pYes, "bg-white"],
              ["P(No)", pNo, "bg-[#e11d48]"],
            ].map(([label, v, color]) => (
              <div key={label} className="mt-5">
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">{label}</span>
                  <span className="tabular-nums text-white">{v.toFixed(4)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div className={cn("h-full rounded-full", color)} animate={{ width: `${v * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
                </div>
              </div>
            ))}
            <div className="mt-7 space-y-1.5 border-t border-white/10 pt-5 text-[13px] leading-6 text-white/70">
              <p>P(No) = (½)ⁿ⁺¹, n = attempts to press "No"</p>
              <p>lim n→∞ P(No) = 0</p>
              <p>E[fun | Yes] = ∞</p>
              <p className="text-white/40">n = {tries}{surrendered ? "  → converged ✓" : ""}</p>
            </div>
            <DecayChart n={tries} done={surrendered} />
          </motion.div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {RSVP_YES.map((r, i) => (
            <motion.a
              key={r.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              href={waLink(r.message)}
              target="_blank"
              rel="noreferrer"
              className={cn(
                "rounded-2xl border px-5 py-5 text-center transition hover:-translate-y-1",
                i === 0 ? "border-white bg-white text-black" : "border-white/60 text-white hover:bg-white/10"
              )}
            >
              <p className="font-serif text-2xl">{r.label}</p>
              <p className={cn("mt-1 text-sm", i === 0 ? "text-black/55" : "text-white/55")}>{r.note}</p>
            </motion.a>
          ))}

          <motion.a
            animate={{ x: pos.x, y: pos.y, rotate: surrendered || !tries ? 0 : tries % 2 ? 4 : -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
            href={surrendered ? waLink(NO_FINAL_MESSAGE) : "#rsvp"}
            target={surrendered ? "_blank" : undefined}
            rel="noreferrer"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") dodge();
            }}
            onClick={(e) => {
              if (surrendered) return;
              e.preventDefault();
              dodge();
            }}
            className={cn(
              "relative z-10 rounded-2xl border px-5 py-5 text-center",
              surrendered ? "border-white bg-white text-black" : "border-white/20 text-white"
            )}
          >
            <p className="font-serif text-2xl">{NO_LABELS[Math.min(tries, NO_LABELS.length - 1)]}</p>
            <p className={cn("mt-1 text-sm", surrendered ? "text-black/55" : "text-white/45")}>
              {surrendered ? "Wise decision 😌" : `P(No) = ${pNo.toFixed(4)}`}
            </p>
          </motion.a>
        </div>

        <div className="mt-24 flex flex-col items-center gap-3 text-white/40">
          <Sparkles size={16} />
          <p className="font-mono text-[11px] uppercase tracking-[0.3em]">
            bandros 2025 → {shortDate(CONFIG.dinnerDate)}
          </p>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  const play = async () => {
    const a = audioRef.current;
    if (!a) return;
    try {
      a.volume = 0.55;
      await a.play();
    } catch {
      /* browser blocked autoplay; button still works */
    }
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) play();
    else a.pause();
  };

  const open = () => {
    setOpened(true);
    play();
  };

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
  }, [opened]);

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white">
      <audio ref={audioRef} src={CONFIG.musicSrc} loop preload="auto" playsInline onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <AnimatePresence>{!opened && <BootScreen key="boot" onOpen={open} />}</AnimatePresence>
      <ProgressBar />
      <Nav />
      <Hero start={opened} />
      <StoryPart id="story" items={STORY.slice(0, 2)} header className="pt-24 sm:pt-32" />
      <ChatSection />
      <StoryPart items={STORY.slice(2, 3)} className="pb-24 sm:pb-32" />
      <RetrySection />
      <StoryPart items={STORY.slice(3)} offset={1} className="pt-24 sm:pt-32" />
      <Gallery />
      <Details />
      <Letter />
      <Rsvp />
      {opened && <MusicButton playing={playing} onToggle={toggle} />}
    </main>
  );
}
