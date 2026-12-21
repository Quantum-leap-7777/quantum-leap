const SCENES = [
  { id: "mist", label: "Mist" },
  { id: "water", label: "Water" },
  { id: "cosmos", label: "Cosmos" },
  { id: "nature", label: "Nature" },
] as const;

function WaterScene() {
  return (
    <div className="bg-scene bg-scene-water">
      <div className="bg-water-glow" />
      <div className="bg-water-caustic bg-water-caustic-a" />
      <div className="bg-water-caustic bg-water-caustic-b" />
      <svg className="bg-water-waves bg-water-waves-back" viewBox="0 0 1440 280" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 96 C 180 36, 320 150, 520 92 C 740 28, 900 148, 1120 86 C 1280 42, 1380 110, 1440 78 L 1440 280 L 0 280 Z"
          fill="rgba(183, 214, 238, 0.55)"
        />
      </svg>
      <svg className="bg-water-waves bg-water-waves-front" viewBox="0 0 1440 280" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 140 C 200 88, 360 188, 560 132 C 780 70, 960 190, 1180 128 C 1320 90, 1400 150, 1440 124 L 1440 280 L 0 280 Z"
          fill="rgba(201, 228, 246, 0.72)"
        />
        <path
          d="M0 188 C 220 150, 400 220, 620 176 C 840 132, 1040 224, 1260 178 C 1360 156, 1410 188, 1440 172 L 1440 280 L 0 280 Z"
          fill="rgba(229, 243, 252, 0.88)"
        />
      </svg>
    </div>
  );
}

function CosmosScene() {
  return (
    <div className="bg-scene bg-scene-cosmos">
      <div className="bg-cosmos-nebula bg-cosmos-nebula-a" />
      <div className="bg-cosmos-nebula bg-cosmos-nebula-b" />
      <svg className="bg-cosmos-stars bg-cosmos-stars-far" viewBox="0 0 390 844" aria-hidden="true">
        <circle cx="28" cy="70" r="1.1" fill="#f4f7ff" />
        <circle cx="86" cy="140" r="0.8" fill="#d7e4ff" />
        <circle cx="150" cy="48" r="1" fill="#f4f7ff" />
        <circle cx="210" cy="188" r="0.7" fill="#e7eeff" />
        <circle cx="268" cy="96" r="1.2" fill="#f4f7ff" />
        <circle cx="332" cy="160" r="0.8" fill="#d7e4ff" />
        <circle cx="48" cy="260" r="0.9" fill="#f4f7ff" />
        <circle cx="124" cy="320" r="0.7" fill="#e7eeff" />
        <circle cx="300" cy="280" r="1" fill="#f4f7ff" />
        <circle cx="360" cy="360" r="0.8" fill="#d7e4ff" />
        <circle cx="70" cy="430" r="0.7" fill="#f4f7ff" />
        <circle cx="180" cy="470" r="1" fill="#e7eeff" />
        <circle cx="250" cy="520" r="0.8" fill="#f4f7ff" />
        <circle cx="40" cy="600" r="0.9" fill="#d7e4ff" />
        <circle cx="140" cy="680" r="0.7" fill="#f4f7ff" />
        <circle cx="310" cy="640" r="1" fill="#e7eeff" />
        <circle cx="200" cy="760" r="0.8" fill="#f4f7ff" />
        <circle cx="350" cy="740" r="0.7" fill="#d7e4ff" />
      </svg>
      <svg className="bg-cosmos-stars bg-cosmos-stars-near" viewBox="0 0 390 844" aria-hidden="true">
        <circle cx="62" cy="110" r="1.6" fill="#ffffff" />
        <circle cx="118" cy="230" r="1.3" fill="#f4f7ff" />
        <circle cx="240" cy="70" r="1.5" fill="#ffffff" />
        <circle cx="318" cy="210" r="1.2" fill="#f4f7ff" />
        <circle cx="90" cy="390" r="1.4" fill="#ffffff" />
        <circle cx="200" cy="340" r="1.2" fill="#f4f7ff" />
        <circle cx="280" cy="450" r="1.5" fill="#ffffff" />
        <circle cx="46" cy="540" r="1.2" fill="#f4f7ff" />
        <circle cx="160" cy="600" r="1.4" fill="#ffffff" />
        <circle cx="330" cy="580" r="1.3" fill="#f4f7ff" />
        <circle cx="220" cy="700" r="1.2" fill="#ffffff" />
      </svg>
      <svg className="bg-cosmos-moon" viewBox="0 0 80 80" aria-hidden="true">
        <mask id="bg-moon-cut">
          <rect width="80" height="80" fill="#fff" />
          <circle cx="52" cy="34" r="23" fill="#000" />
        </mask>
        <circle cx="40" cy="40" r="26" fill="#f6efd4" mask="url(#bg-moon-cut)" />
      </svg>
    </div>
  );
}

function NatureScene() {
  return (
    <div className="bg-scene bg-scene-nature">
      <div className="bg-nature-sun" />
      <svg className="bg-nature-hills" viewBox="0 0 1440 360" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 150 C 180 90, 320 190, 520 130 C 740 64, 920 180, 1140 120 C 1280 82, 1380 140, 1440 118 L 1440 360 L 0 360 Z"
          fill="rgba(186, 214, 196, 0.72)"
        />
        <path
          d="M0 210 C 200 160, 380 250, 580 196 C 800 136, 980 250, 1200 190 C 1320 158, 1400 210, 1440 188 L 1440 360 L 0 360 Z"
          fill="rgba(168, 198, 176, 0.78)"
        />
        <path
          d="M0 268 C 220 230, 420 300, 640 258 C 860 214, 1060 304, 1280 256 C 1360 238, 1410 268, 1440 254 L 1440 360 L 0 360 Z"
          fill="rgba(214, 228, 206, 0.92)"
        />
      </svg>
      <svg className="bg-nature-mote bg-nature-mote-a" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3 C 16 8, 18 12, 12 21 C 6 12, 8 8, 12 3 Z" fill="rgba(122, 158, 112, 0.45)" />
      </svg>
      <svg className="bg-nature-mote bg-nature-mote-b" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3 C 16 8, 18 12, 12 21 C 6 12, 8 8, 12 3 Z" fill="rgba(90, 140, 150, 0.38)" />
      </svg>
      <svg className="bg-nature-mote bg-nature-mote-c" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="3.2" fill="rgba(232, 214, 150, 0.55)" />
      </svg>
    </div>
  );
}

/** Decorative scenes plus a temporary pill switcher for the background preview. */
export function BgPreview() {
  return (
    <>
      <div className="bg-stage" aria-hidden="true">
        <WaterScene />
        <CosmosScene />
        <NatureScene />
      </div>
      <div className="bg-switch no-print" role="group" aria-label="Background preview">
        {SCENES.map((scene) => (
          <button
            key={scene.id}
            type="button"
            data-bg-pick={scene.id}
            aria-pressed={scene.id === "mist" ? "true" : "false"}
          >
            {scene.label}
          </button>
        ))}
      </div>
    </>
  );
}
