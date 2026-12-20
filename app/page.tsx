"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";
import { weddingData } from "./weddingData";

const WEDDING_DATE = new Date(weddingData.date.iso);
function RosePetalRain() {
  const petals = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="rose-rain" aria-hidden="true">
      {petals.map((petal) => (
        <span
          key={petal}
          className="rose-petal"
          style={{
            left: `${(petal * 37) % 100}%`,
            animationDelay: `${(petal % 8) * 0.8}s`,
            animationDuration: `${7 + (petal % 5)}s`,
            width: `${10 + (petal % 5) * 2}px`,
          }}
        />
      ))}
    </div>
  );
}
function PeacockMark() {
  return (
    <div className="peacock-mark" aria-hidden="true">
      <span className="feather f1" />
      <span className="feather f2" />
      <span className="feather f3" />
      <span className="feather f4" />
      <span className="feather f5" />
      <span className="peacock-body">♧</span>
    </div>
  );
}
function ScratchReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scratching = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;

    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    ctx.scale(ratio, ratio);

    const w = rect.width;
    const h = rect.height;

    const arch = new Path2D();

    arch.rect(0, 0, w, h);
    arch.closePath();

    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#f5dfaa");
    gradient.addColorStop(0.5, "#c99b4e");
    gradient.addColorStop(1, "#f4d99b");

    ctx.fillStyle = gradient;
    ctx.fill(arch);

    ctx.save();
    ctx.clip(arch);

    ctx.strokeStyle = "rgba(255,255,255,.3)";
    for (let x = -h; x < w + h; x += 19) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#681b37";
    ctx.font = "600 15px Georgia";
    ctx.fillText("SCRATCH TO REVEAL", w / 2, h * 0.49);

    ctx.font = "italic 38px Georgia";
    ctx.fillText("the Couple", w / 2, h * 0.57);

    ctx.restore();

    ctx.strokeStyle = "#fff0c0";
    ctx.lineWidth = 3;
    ctx.stroke(arch);
  }, []);

  const scratch = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!scratching.current || revealed) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(e.clientX - rect.left, e.clientY - rect.top, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    let total = 0;

    for (let i = 3; i < pixels.data.length; i += 48) {
      if (pixels.data[i] < 30) cleared++;
      total++;
    }

    if (cleared / total > 0.34) {
      setRevealed(true);
      scratching.current = false;
    }
  };

  return (
    <div className="scratch-reveal">
      <Image
        src={weddingData.images.main}
        alt="Parth and Urvisha"
        fill
        priority
        className="scratch-photo"
      />

      <canvas
        ref={canvasRef}
        className={`scratch-canvas ${revealed ? "scratch-done" : ""}`}
        onPointerDown={(e) => {
          scratching.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          scratch(e);
        }}
        onPointerMove={scratch}
        onPointerUp={() => (scratching.current = false)}
        onPointerCancel={() => (scratching.current = false)}
      />

      {!revealed && (
        <button
          className="scratch-button"
          onClick={() => setRevealed(true)}
          type="button"
        >
          ✧ TAP TO REVEAL INSTEAD
        </button>
      )}
    </div>
  );
}

export default function Home() {
  const [opened, setOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState("Joyfully accepts");
  const [rsvpSent, setRsvpSent] = useState(false);
  const [language, setLanguage] = useState<"en" | "gu">("en");

  const t = (en: string, gu: string) => (language === "en" ? en : gu);

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const submitRsvp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!guestName.trim()) return;
    setRsvpSent(true);
  };

  const seen = new Set<string>();
  const venues = weddingData.events
    .flatMap((day) => day.items)
    .filter((e) => {
      if (seen.has(e.venue)) return false;
      seen.add(e.venue);
      return true;
    });

  return (
    <main className="site-shell">
      <RosePetalRain />
      <div
        className={`envelope-screen ${opened ? "envelope-gone" : ""}`}
        aria-hidden={opened}
      >
        <div className="envelope-stars" />

        <p lang="sa" className="font-deva text-xl text-gold-deep md:text-2xl ">
          {weddingData.main.title}
        </p>
        <div className="envelope-topline">A WEDDING INVITATION</div>
        <div
          className={`envelope ${isOpening ? "is-opening" : ""}`}
          role="button"
          tabIndex={0}
          aria-label="Open wedding invitation"
          onClick={() => {
            if (!isOpening) setIsOpening(true);
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isOpening) {
              e.preventDefault();
              setIsOpening(true);
            }
          }}
        >
          {/* Card hidden inside envelope */}
          <div
            className="invite-card"
            onAnimationEnd={(e) => {
              if (e.animationName === "smooth-card-reveal") {
                setOpened(true);
              }
            }}
          >
            <div className="invite-card-inner">
              <p className="card-ganesh">|| Shri Ganeshaya Namah ||</p>

              <span className="card-small-title">THE WEDDING INVITATION</span>

              <div className="card-ornament">✦</div>

              <h2>
                {weddingData.couple.groom} <i>&amp;</i>{" "}
                {weddingData.couple.bride}
              </h2>

              <div className="card-divider">❧</div>

              <p className="card-date">{weddingData.date.short}</p>

              <span className="card-blessing">WITH LOVE & BLESSINGS</span>
            </div>
          </div>

          {/* Envelope opening flap */}
          <div className="envelope-flap">
            <div className="envelope-flap-shape" />

            {/* Front folded pocket is created with CSS */}
            <div className="envelope-seal">
              <span>
                {weddingData.couple.groomshort}
                <i>&amp;</i> {weddingData.couple.brideshort}
              </span>
              <small>WITH LOVE</small>
            </div>
          </div>

          <div className="envelope-name">
            {weddingData.couple.groom} <i>&amp;</i> {weddingData.couple.bride}
          </div>

          <div className="envelope-date">{weddingData.date.display}</div>
        </div>
        <p className="tap-note">
          TOUCH TO OPEN YOUR INVITATION <span>✦</span>
        </p>
        <div className="envelope-bottom">
          MADE WITH LOVE · {weddingData.date.monthyear}
        </div>
      </div>

      <div className={`invitation-site ${opened ? "site-visible" : ""}`}>
        <header className="site-header">
          <a className="brand" href="#home">
            {weddingData.couple.groomshort} <i>&</i>{" "}
            {weddingData.couple.brideshort}
          </a>
          <nav>
            <a href="#story">OUR STORY</a>
            <a href="#events">THE CELEBRATION</a>
            <a href="#gallery">GALLERY</a>
            <a href="#rsvp">RSVP</a>
          </nav>
          <div className="header-right">
            <span className="header-date">{weddingData.date.display}</span>

            {/* <div className="language-switch">
              <button
                className={language === "en" ? "active" : ""}
                onClick={() => setLanguage("en")}
              >
                EN
              </button>

              <button
                className={language === "gu" ? "active" : ""}
                onClick={() => setLanguage("gu")}
              >
                ગુજરાતી
              </button>
            </div> */}
          </div>
        </header>

        <section className="hero-section" id="home">
          <div className="hero-sparkle sparkle-a">✧</div>
          <div className="hero-sparkle sparkle-b">✦</div>
          <div className="hero-content">
            <div className="ganesh-intro-logo">
              <Image
                src="/images/ganesh-logo1.png"
                alt="Lord Ganesha"
                width={240}
                height={145}
                priority
              />
            </div>
            {/* <p className="eyebrow"><span /> WITH THE BLESSINGS OF OUR FAMILIES <span /></p> */}
            <p
              lang="sa"
              className="font-deva text-xl text-gold-deep md:text-2xl "
            >
              {weddingData.inner.title}
            </p>
            <p className="hero-subtitle">{weddingData.messages.subtitle}</p>
            <div className="couple-names">
              {/* Groom */}
              <div className="couple-name-block couple-name-block--groom">
                <p className="couple-name">{weddingData.couple.groom}</p>
                <p className="couple-parent-label">
                  Son of
                  <span className="couple-parent-name">
                    {weddingData.couple.groomParents}
                  </span>
                </p>
              </div>

              {/* Ampersand */}
              <span className="couple-ampersand" aria-hidden="true">
                &amp;
              </span>

              {/* Bride */}
              <div className="couple-name-block couple-name-block--bride">
                <p className="couple-name">{weddingData.couple.bride}</p>
                <p className="couple-parent-label">
                  Daughter of
                  <span className="couple-parent-name">
                    {weddingData.couple.brideParents}
                  </span>
                </p>
              </div>
            </div>
            <p className="hero-subtitle">
              Two hearts. One beautiful journey.
              <br />A lifetime of love begins here.
            </p>
            <div className="hero-date">
              <span>{weddingData.date.weekday}</span>
              <b>{weddingData.date.date}</b>
              <span>
                {weddingData.date.month}
                <br />
                {weddingData.date.year}
              </span>
            </div>
            <a className="outline-link" href="#invitation">
              DISCOVER OUR INVITATION <span>↓</span>
            </a>
          </div>

          <div className="hero-portrait-wrap">
            <div className="portrait-ornament">✧</div>

            <div className="portrait-frame portrait-frame--scratch">
              <ScratchReveal />
            </div>

            <p className="portrait-caption">THE BEGINNING OF FOREVER</p>
          </div>

          <div className="hero-bottom-note">
            SCROLL TO EXPLORE <span>↓</span>
          </div>
        </section>

        <section className="welcome-section" id="invitation">
          <div className="side-flower">❀</div>
          <div className="section-ornament">✦　✧　✦</div>
          <p className="eyebrow dark">A JOYOUS CELEBRATION AWAITS</p>
          <h2>
            With hearts full of joy,
            <br />
            <em>we invite you</em>
          </h2>
          <p className="welcome-copy">{weddingData.messages.welcome}</p>
          <div className="gold-divider">
            <span>❧</span>
          </div>
          <p className="count-label">THE COUNTDOWN TO OUR FOREVER</p>
          <div className="countdown-grid">
            {[
              ["days", "DAYS"],
              ["hours", "HOURS"],
              ["minutes", "MINUTES"],
              ["seconds", "SECONDS"],
            ].map(([key, label]) => (
              <div className="count-cell" key={key}>
                <strong>
                  {String(timeLeft[key as keyof typeof timeLeft]).padStart(
                    2,
                    "0",
                  )}
                </strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <p className="signature">
            With love & gratitude,
            <br />
            <strong>
              {weddingData.couple.bride} & {weddingData.couple.groom}
            </strong>
          </p>
          <div className="side-flower right">❀</div>
        </section>

        <section className="wedding-events" id="events">
          <div className="wedding-events__pattern" aria-hidden="true" />

          <div className="wedding-events__inner">
            <header className="wedding-events__header">
              <PeacockMark />

              <p className="wedding-events__script">Join us for</p>
              <h2>Wedding Events</h2>

              <div className="wedding-events__ornament">
                <span />
                <b>✦ ❧ ✦</b>
                <span />
              </div>

              <p className="wedding-events__intro">
                A beautiful celebration of love, rituals and blessings.
              </p>
            </header>

            {weddingData.events.map((day, dayIndex) => (
              <div key={dayIndex}>
                <div
                  className={`wedding-events__day ${
                    dayIndex > 0 ? "wedding-events__day--second" : ""
                  }`}
                >
                  <span>{day.day}</span>
                </div>
                <div className="venue-list">
                  {venues.map((v, i) => (
                    <article className="venue-card" key={i}>
                      <div className="venue-card__icon">⌖</div>
                      <span className="venue-card__label">VENUE</span>
                      <h3>{v.venue}</h3>
                      {v.address && v.address !== v.venue && <p>{v.address}</p>}
                      <a
                        className="wedding-event__directions"
                        href={v.directions}
                        target="_blank"
                        rel="noreferrer"
                      >
                        ↗ &nbsp; GET DIRECTIONS
                      </a>
                    </article>
                  ))}
                </div>

                {/* <div className="wedding-events__timeline">
                  {day.items.map((event, eventIndex) => (
                    <article
                      className="wedding-event"
                      key={`${dayIndex}-${eventIndex}`}
                    >
                      <div className="wedding-event__timeline-icon">
                        {event.icon}
                      </div>

                      <div className="wedding-event__card">
                        <span className="wedding-event__time">
                          {event.time}
                        </span>

                        <h3>{event.title}</h3>

                        <p className="wedding-event__description">
                          {event.description}
                        </p>

                        <div className="wedding-event__meta">
                          <span className="wedding-event__meta-icon">▦</span>
                          <p>{event.date}</p>
                        </div>

                        <div className="wedding-event__meta">
                          <span className="wedding-event__meta-icon">◷</span>
                          <p>{event.time} onwards</p>
                        </div>

                        <div className="wedding-event__meta">
                          <span className="wedding-event__meta-icon">♧</span>
                          <p>
                            <span>Dress code · </span>
                            {event.dressCode}
                          </p>
                        </div>

                        <div className="wedding-event__meta wedding-event__venue">
                          <span className="wedding-event__meta-icon">⌖</span>
                          <p>
                            <strong>{event.venue}</strong>
                            <small>{event.address}</small>
                          </p>
                        </div>

                        <a
                          className="wedding-event__directions"
                          href={event.directions}
                          target="_blank"
                          rel="noreferrer"
                        >
                          ↗ &nbsp; GET DIRECTIONS
                        </a>
                      </div>
                    </article>
                  ))}
                </div> */}
              </div>
            ))}

            <p className="wedding-events__footer">
              {weddingData.footer.message}
            </p>
          </div>
        </section>

        <footer className="site-footer">
          <div className="footer-monogram">
            {weddingData.couple.groomshort} <i>&</i>{" "}
            {weddingData.couple.brideshort}
          </div>
          <p>ONE LOVE · ONE LIFE · FOREVER</p>
          <strong>
            {weddingData.couple.groom} & {weddingData.couple.bride}
          </strong>
          <span>{weddingData.date.short}</span>
          <div className="footer-credit">
            <span className="footer-credit__label">
              WEDDING CARD CREATED BY
            </span>
            <a
              className="footer-instagram"
              href={weddingData.footer.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit Instagram profile"
            >
              <svg
                className="instagram-logo"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle
                  cx="17.5"
                  cy="6.8"
                  r="0.8"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>

              <span>{weddingData.footer.instagram}</span>
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
