/** Full-viewport moonlit ocean. Motion is the video; reduced motion uses the poster in CSS. */
export function OceanBackground() {
  return (
    <div className="ocean-bg" aria-hidden="true">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/video/moonlit-ocean-poster.jpg"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/video/moonlit-ocean-bg.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
