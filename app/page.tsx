"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";

const WEDDING_DATE = new Date("2027-12-07T00:00:00+05:30");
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
  return <div className="peacock-mark" aria-hidden="true"><span className="feather f1" /><span className="feather f2" /><span className="feather f3" /><span className="feather f4" /><span className="feather f5" /><span className="peacock-body">♧</span></div>;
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
        src="/images/yash.webp"
        alt="Yash"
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
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [guestName, setGuestName] = useState("");
  const [attendance, setAttendance] = useState("Joyfully accepts");
  const [rsvpSent, setRsvpSent] = useState(false);
  const [language, setLanguage] = useState<"en" | "gu">("en");

  const t = (en: string, gu: string) =>
    language === "en" ? en : gu;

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

  return (
    <main className="site-shell">
      <RosePetalRain />
      <div className={`envelope-screen ${opened ? "envelope-gone" : ""}`} aria-hidden={opened}>
        <div className="envelope-stars" />

        <p lang="sa" className="font-deva text-xl text-gold-deep md:text-2xl ">॥ श्री गणेशाय नमः ॥</p>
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

              <span className="card-small-title">
                THE WEDDING INVITATION
              </span>

              <div className="card-ornament">✦</div>

              <h2>Yash <i>&amp;</i> Yashvi</h2>

              <div className="card-divider">❧</div>

              <p className="card-date">07 · 12 · 2027</p>

              <span className="card-blessing">
                WITH LOVE & BLESSINGS
              </span>
            </div>
          </div>

          {/* Envelope opening flap */}
          <div className="envelope-flap" >
            <div className="envelope-flap-shape" />


            {/* Front folded pocket is created with CSS */}
            <div className="envelope-seal">
              <span>Y <i>&amp;</i> Y</span>
              <small>WITH LOVE</small>
            </div>
          </div>

          <div className="envelope-name">
            Yash <i>&amp;</i> Yashvi
          </div>

          <div className="envelope-date">
            07 · 12 · 2027
          </div>
        </div>
        <p className="tap-note">TOUCH TO OPEN YOUR INVITATION <span>✦</span></p>
        <div className="envelope-bottom">MADE WITH LOVE · DECEMBER 2027</div>
      </div>

      <div className={`invitation-site ${opened ? "site-visible" : ""}`}>
        <header className="site-header">
          <a className="brand" href="#home">Y <i>&</i> Y</a>
          <nav><a href="#story">OUR STORY</a><a href="#events">THE CELEBRATION</a><a href="#gallery">GALLERY</a><a href="#rsvp">RSVP</a></nav>
          <div className="header-right">
            <span className="header-date">
              {t("07 DECEMBER 2027", "૦૭ ડિસેમ્બર ૨૦૨૭")}
            </span>

            <div className="language-switch">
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
            </div>
          </div>
        </header>

        <section className="hero-section" id="home">
          <div className="hero-sparkle sparkle-a">✧</div><div className="hero-sparkle sparkle-b">✦</div>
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
            <p lang="sa" className="font-deva text-xl text-gold-deep md:text-2xl ">॥ श्री गणेशाय नमः ॥</p>
            <p className="hero-subtitle" >
              With the divine blessings of Lord Ganesha and the love of our families, we joyfully invite you to celebrate the wedding of
            </p>
            <div className="couple-names">
              {/* Bride */}
              <div className="couple-name-block couple-name-block--bride">
                <p className="couple-name">Dhruvi</p>
                <p className="couple-parent-label">
                  Daughter of
                  <span className="couple-parent-name">
                    Vanitaben &amp; Nileshbhai
                  </span>
                </p>
              </div>

              {/* Ampersand */}
              <span className="couple-ampersand" aria-hidden="true">
                &amp;
              </span>

              {/* Groom */}
              <div className="couple-name-block couple-name-block--groom">
                <p className="couple-name">Nikunj</p>
                <p className="couple-parent-label">
                  Son of
                  <span className="couple-parent-name">
                    Taramatiben &amp; Dharmendrabhai
                  </span>
                </p>
              </div>
            </div>
            <p className="hero-subtitle">Two hearts. One beautiful journey.<br />A lifetime of love begins here.</p>
            <div className="hero-date"><span>MONDAY</span><b>07</b><span>DECEMBER<br />2027</span></div>
            <a className="outline-link" href="#invitation">DISCOVER OUR INVITATION <span>↓</span></a>
          </div>

          <div className="hero-portrait-wrap">
            <div className="portrait-ornament">✧</div>

            <div className="portrait-frame portrait-frame--scratch">
              <ScratchReveal />
            </div>

            <p className="portrait-caption">
              THE BEGINNING OF FOREVER
            </p>
          </div>

          <div className="hero-bottom-note">SCROLL TO EXPLORE <span>↓</span></div>
        </section>

        <section className="welcome-section" id="invitation">
          <div className="side-flower">❀</div>
          <div className="section-ornament">✦　✧　✦</div>
          <p className="eyebrow dark">A JOYOUS CELEBRATION AWAITS</p>
          <h2>With hearts full of joy,<br /><em>we invite you</em></h2>
          <p className="welcome-copy">Together with our families, we invite you to join us as we celebrate love, laughter, and the beginning of our forever. Your blessings and presence will make our day truly unforgettable.</p>
          <div className="gold-divider"><span>❧</span></div>
          <p className="count-label">THE COUNTDOWN TO OUR FOREVER</p>
          <div className="countdown-grid">
            {Object.entries(timeLeft).map(([label, value]) => <div className="count-cell" key={label}><strong>{String(value).padStart(2, "0")}</strong><span>{label}</span></div>)}
          </div>
          <p className="signature">With love & gratitude,<br /><strong>Yash & Yashvi</strong></p>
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
                Two days of rituals, music and blessings in Viramgam.
              </p>
            </header>

            {/* DAY ONE */}
            <div className="wedding-events__day">
              <span>DAY ONE · THURSDAY, 28 JANUARY 2027</span>
            </div>

            <div className="wedding-events__timeline">
              <article className="wedding-event">
                <div className="wedding-event__timeline-icon">♙</div>

                <div className="wedding-event__card">
                  <span className="wedding-event__time">2:45 PM</span>
                  <h3>Mandap Muhurat</h3>
                  <p className="wedding-event__description">
                    An auspicious Ganesh puja blesses the mandap as the wedding
                    festivities begin.
                  </p>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">▦</span>
                    <p>Thursday, 28 January 2027</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">◷</span>
                    <p>2:45 PM onwards</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">♧</span>
                    <p><span>Dress code · </span>Traditional Indian</p>
                  </div>

                  <div className="wedding-event__meta wedding-event__venue">
                    <span className="wedding-event__meta-icon">⌖</span>
                    <p>
                      <strong>Om Bunglows</strong>
                      <small>23, Om Bunglows, Opp. Navyug School, Viramgam</small>
                    </p>
                  </div>

                  <a
                    className="wedding-event__directions"
                    href="https://maps.app.goo.gl/By1iuzFuZFrLtPrb6"
                    target="_blank"
                    rel="noreferrer"
                  >
                    ↗ &nbsp; GET DIRECTIONS
                  </a>
                </div>
              </article>

              <article className="wedding-event">
                <div className="wedding-event__timeline-icon">❋</div>

                <div className="wedding-event__card">
                  <span className="wedding-event__time">9:00 PM</span>
                  <h3>Garba</h3>
                  <p className="wedding-event__description">
                    A joyous night of dhol, dandiya and swirling garba under the stars.
                  </p>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">▦</span>
                    <p>Thursday, 28 January 2027</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">◷</span>
                    <p>9:00 PM onwards</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">♧</span>
                    <p><span>Dress code · </span>Chaniya Choli &amp; Kediyu</p>
                  </div>

                  <div className="wedding-event__meta wedding-event__venue">
                    <span className="wedding-event__meta-icon">⌖</span>
                    <p>
                      <strong>Kankuba Farmhouse Partyplot</strong>
                      <small>Viramgam</small>
                    </p>
                  </div>

                  <a
                    className="wedding-event__directions"
                    href="https://www.google.com/maps/search/?api=1&query=Kankuba+Farmhouse+Partyplot+Viramgam"
                    target="_blank"
                    rel="noreferrer"
                  >
                    ↗ &nbsp; GET DIRECTIONS
                  </a>
                </div>
              </article>
            </div>

            {/* DAY TWO */}
            <div className="wedding-events__day wedding-events__day--second">
              <span>DAY TWO · FRIDAY, 29 JANUARY 2027</span>
            </div>

            <div className="wedding-events__timeline">
              <article className="wedding-event">
                <div className="wedding-event__timeline-icon">♔</div>

                <div className="wedding-event__card">
                  <span className="wedding-event__time">10:00 AM</span>
                  <h3>Mameru</h3>
                  <p className="wedding-event__description">
                    The bride’s maternal family arrives with gifts, sweets and
                    heartfelt blessings.
                  </p>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">▦</span>
                    <p>Friday, 29 January 2027</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">◷</span>
                    <p>10:00 AM onwards</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">♧</span>
                    <p><span>Dress code · </span>Traditional Indian</p>
                  </div>

                  <div className="wedding-event__meta wedding-event__venue">
                    <span className="wedding-event__meta-icon">⌖</span>
                    <p>
                      <strong>Kankuba Farmhouse Partyplot</strong>
                      <small>Viramgam</small>
                    </p>
                  </div>

                  <a
                    className="wedding-event__directions"
                    href="https://www.google.com/maps/search/?api=1&query=Kankuba+Farmhouse+Partyplot+Viramgam"
                    target="_blank"
                    rel="noreferrer"
                  >
                    ↗ &nbsp; GET DIRECTIONS
                  </a>
                </div>
              </article>

              <article className="wedding-event">
                <div className="wedding-event__timeline-icon">♧</div>

                <div className="wedding-event__card">
                  <span className="wedding-event__time">5:15 PM</span>
                  <h3>Wedding Ceremony (Pheras)</h3>
                  <p className="wedding-event__description">
                    Dhruvi &amp; Nikunj take the seven sacred vows around the holy fire.
                  </p>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">▦</span>
                    <p>Friday, 29 January 2027</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">◷</span>
                    <p>5:15 PM onwards</p>
                  </div>

                  <div className="wedding-event__meta">
                    <span className="wedding-event__meta-icon">♧</span>
                    <p><span>Dress code · </span>Royal Traditional</p>
                  </div>

                  <div className="wedding-event__meta wedding-event__venue">
                    <span className="wedding-event__meta-icon">⌖</span>
                    <p>
                      <strong>Kankuba Farmhouse Partyplot</strong>
                      <small>Viramgam</small>
                    </p>
                  </div>

                  <a
                    className="wedding-event__directions"
                    href="https://www.google.com/maps/search/?api=1&query=Kankuba+Farmhouse+Partyplot+Viramgam"
                    target="_blank"
                    rel="noreferrer"
                  >
                    ↗ &nbsp; GET DIRECTIONS
                  </a>
                </div>
              </article>
            </div>

            <p className="wedding-events__footer">
              YOUR PRESENCE WILL MAKE OUR CELEBRATION COMPLETE
            </p>
          </div>
        </section>


        {/* <section className="couple-section" id="story">
          <div className="couple-heading"><p className="eyebrow dark">TWO SOULS, ONE DESTINY</p><h2>Meet the <em>couple</em></h2><p>Every love story is beautiful, but ours is our favourite.</p></div>
          <div className="couple-cards">
            <article className="person-card groom-card"><div className="person-photo"><Image src="/images/yash.webp" alt="Yash" fill sizes="(max-width: 760px) 80vw, 32vw" className="person-image" /></div><span className="person-role">THE GROOM</span><h3>Yash</h3><p>A heart ready for a lifetime of memories.</p></article>
            <div className="ampersand">&</div>
            <article className="person-card bride-card"><div className="bride-placeholder"><span>Y</span><small>HER PORTRAIT</small></div><span className="person-role">THE BRIDE</span><h3>Yashvi</h3><p>Her photograph will be added soon.</p></article>
          </div>
          <div className="story-note"><span>❧</span><p>And so, two families come together<br />to celebrate a promise of forever.</p><span>❧</span></div>
        </section> */}


        {/* <section className="events-section" id="events">
          <div className="event-stars" />
          <div className="event-heading"><p className="eyebrow light"><span /> SAVE THE DATE <span /></p><h2>The wedding<br /><em>celebration</em></h2><p>One special day, a lifetime of memories.</p></div>
          <PeacockMark />
          <div className="event-date-lockup"><span>MONDAY</span><strong>07</strong><span>DECEMBER<br />2027</span></div>
          <div className="event-cards">
            <article className="event-card"><span className="event-icon">✧</span><small>THE MAIN CELEBRATION</small><h3>Wedding Ceremony</h3><p>Join us as we begin our forever, surrounded by family, friends, and blessings.</p><span className="event-detail">TIME & VENUE TO BE ANNOUNCED</span></article>
            <article className="event-card"><span className="event-icon">❀</span><small>LET'S CELEBRATE TOGETHER</small><h3>Wedding Festivities</h3><p>More joyful moments and celebrations with our loved ones.</p><span className="event-detail">FUNCTION DETAILS COMING SOON</span></article>
          </div>
          <p className="event-footer">YOUR PRESENCE IS OUR PRESENT</p>
        </section> */}

        {/* <section className="gallery-section" id="gallery">
          <p className="eyebrow dark">A GLIMPSE OF US</p><h2>Moments to <em>treasure</em></h2>
          <div className="gallery-grid"><div className="gallery-main"><Image src="/images/yash.webp" alt="Yash outdoors" fill sizes="(max-width: 760px) 90vw, 45vw" className="gallery-image" /><span>YASH</span></div><div className="gallery-placeholder"><div>Y <i>&</i> Y</div><p>OUR PHOTOS<br />COMING SOON</p></div></div>
        </section> */}

        {/* <section className="rsvp-section" id="rsvp">
          <div className="rsvp-inner"><p className="eyebrow light">WE HOPE YOU CAN JOIN US</p><h2>Kindly <em>reply</em></h2><p className="rsvp-copy">Your presence will make our celebration complete. Let us know if you can join us.</p>
            {rsvpSent ? <div className="rsvp-success"><span>✦</span><h3>Thank you, {guestName}!</h3><p>Your response has been noted in this demo invitation.</p></div> : <form className="rsvp-form" onSubmit={submitRsvp}><label htmlFor="guestName">YOUR NAME</label><input id="guestName" value={guestName} onChange={(e) => setGuestName(e.target.value)} placeholder="Enter your name" required /><label htmlFor="attendance">YOUR RESPONSE</label><select id="attendance" value={attendance} onChange={(e) => setAttendance(e.target.value)}><option>Joyfully accepts</option><option>Regretfully declines</option></select><button type="submit">SEND RESPONSE <span>↗</span></button></form>}
          </div>
        </section> */}

        <footer className="site-footer"><div className="footer-monogram">Y <i>&</i> Y</div><p>ONE LOVE · ONE LIFE · FOREVER</p><strong>Yash & Yashvi</strong><span>07 · 12 · 2027</span></footer>
      </div>
    </main>
  );
}
