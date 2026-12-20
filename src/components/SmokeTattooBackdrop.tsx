const WATERMARK_EMBLEM_SRC =
  '/assets/aistudio/691081337_2183890882373980_1563575005475859785_n.jpg_4f20d401.png';
const TRIBAL_SIDE_SRC = '/src/assets/images/tribal_side_filigree_1797769389886.jpg';
const GOTHIC_UNDER_SRC = '/src/assets/images/gothic_under_watermark_1797776755857.jpg';
const GEOMETRIC_SRC = '/src/assets/images/geometric_watermark_1797780023631.jpg';
const TREE_SRC = '/src/assets/images/tree_watermark_1797780024469.jpg';
const IREZUMI_SRC = '/src/assets/images/irezumi_watermark_1797780025113.jpg';

/**
 * Full-viewport dark distressed black texture layered with subtle Japanese Irezumi
 * waves, a Tree of Life corner motif, sacred geometric crown, centered Guatyes emblem
 * flanked by mirrored tribal wings, and gothic ornamental filigree underneath.
 */
export function SmokeTattooBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
    >
      {/* 1. Dark distressed black texture */}
      <div className="absolute inset-0 distressed-texture opacity-100" />

      {/* 2. Full-bleed Japanese Irezumi wind-bars, waves & sakura background watermark */}
      <img
        src={IREZUMI_SRC}
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-center grayscale contrast-125 opacity-[0.05] mix-blend-screen select-none"
      />

      {/* 3. Tree of Life watermark grounded in the lower-left margin */}
      <img
        src={TREE_SRC}
        alt=""
        className="absolute -bottom-8 -left-12 sm:-left-10 w-[260px] sm:w-[380px] lg:w-[460px] h-auto object-contain grayscale contrast-125 opacity-[0.08] mix-blend-screen select-none"
      />

      {/* 4. Vertical centerpiece totem: Sacred Geometric crown -> Emblem + Tribal wings -> Gothic filigree */}
      <div className="absolute inset-0 flex items-center justify-center px-2">
        <div className="flex flex-col items-center justify-center w-full max-w-[1680px]">
          <img
            src={GEOMETRIC_SRC}
            alt=""
            className="w-[240px] sm:w-[360px] lg:w-[470px] -mb-6 sm:-mb-10 lg:-mb-12 h-auto object-contain grayscale contrast-125 opacity-[0.075] mix-blend-screen select-none"
          />
          <div className="flex items-center justify-center w-full">
            <img
              src={TRIBAL_SIDE_SRC}
              alt=""
              className="w-[26vw] max-w-[440px] min-w-[110px] -mr-6 sm:-mr-10 lg:-mr-14 h-auto object-contain grayscale contrast-125 opacity-[0.08] mix-blend-screen -scale-x-100 select-none"
            />
            <img
              src={WATERMARK_EMBLEM_SRC}
              alt=""
              className="relative z-10 shrink-0 w-[240px] sm:w-[380px] lg:w-[490px] aspect-square object-contain grayscale contrast-125 opacity-[0.085] mix-blend-screen select-none"
            />
            <img
              src={TRIBAL_SIDE_SRC}
              alt=""
              className="w-[26vw] max-w-[440px] min-w-[110px] -ml-6 sm:-ml-10 lg:-ml-14 h-auto object-contain grayscale contrast-125 opacity-[0.08] mix-blend-screen select-none"
            />
          </div>
          <img
            src={GOTHIC_UNDER_SRC}
            alt=""
            className="w-[230px] sm:w-[360px] lg:w-[460px] -mt-5 sm:-mt-8 lg:-mt-10 h-auto object-contain grayscale contrast-125 opacity-[0.08] mix-blend-screen select-none"
          />
        </div>
      </div>

      {/* 6. Soft edge-to-center dark vignette keeping foreground crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0.54) 68%, rgba(0,0,0,0.86) 100%)',
        }}
      />
    </div>
  );
}
