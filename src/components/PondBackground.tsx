/** Full-viewport pond valley. Motion is the video; reduced motion uses the poster in CSS. */
export function PondBackground() {
  return (
    <div className="pond-bg" aria-hidden="true">
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/video/pond-poster.jpg"
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src="/video/pond-loop-bg.mp4" type="video/mp4" />
      </video>
    </div>
  );
}
