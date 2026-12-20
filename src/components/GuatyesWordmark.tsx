interface GuatyesWordmarkProps {
  text: string;
  size?: 'hero' | 'section';
  className?: string;
}

/**
 * Glyptic DJR-inspired "GUATYES" logotype: crisp white-on-top to grey-on-below
 * gradient with a subtle hint of crimson red highlights (no heavy red outline).
 */
export function GuatyesWordmark({ text, size = 'hero', className = '' }: GuatyesWordmarkProps) {
  const upper = text.toUpperCase();

  if (size === 'section') {
    return (
      <span className={`chicano-brand inline-block select-none ${className}`}>
        {upper}
      </span>
    );
  }

  return (
    <span className={`inline-flex flex-col items-start select-none ${className}`}>
      <span
        className="relative inline-block"
        style={{
          filter:
            'drop-shadow(0 6px 14px rgba(0,0,0,0.95)) drop-shadow(0 1px 10px rgba(220,38,38,0.18))',
        }}
      >
        <svg
          viewBox="-6 0 396 96"
          className="w-[244px] sm:w-[306px] lg:w-[356px] h-auto overflow-visible"
          role="img"
          aria-label={upper}
        >
          <defs>
            {/* Clean white on top fading to cool grey below */}
            <linearGradient id="guatyesWhiteGrey" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#F4F4F5" />
              <stop offset="56%" stopColor="#B8B8C0" />
              <stop offset="82%" stopColor="#7C7C85" />
              <stop offset="100%" stopColor="#52525B" />
            </linearGradient>

            {/* Very subtle directional crimson highlight glint — NOT a full outline */}
            <linearGradient id="guatyesRedGlint" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#DC2626" stopOpacity="0" />
              <stop offset="38%" stopColor="#DC2626" stopOpacity="0" />
              <stop offset="56%" stopColor="#EF4444" stopOpacity="0.48" />
              <stop offset="72%" stopColor="#DC2626" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
            </linearGradient>

            {/* Hairline metallic rule with a whisper of red toward the center */}
            <linearGradient id="guatyesMetalRule" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#71717A" stopOpacity="0" />
              <stop offset="22%" stopColor="#A1A1AA" stopOpacity="0.55" />
              <stop offset="46%" stopColor="#DC2626" stopOpacity="0.72" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="54%" stopColor="#DC2626" stopOpacity="0.72" />
              <stop offset="78%" stopColor="#A1A1AA" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#71717A" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Deep carved black shadow behind letters */}
          <text
            x="2"
            y="67"
            fontFamily="'Glyptic DJR', 'Glyptic', 'Cinzel', Georgia, serif"
            fontWeight="900"
            fontSize="66"
            letterSpacing="6"
            fill="#000000"
            stroke="#000000"
            strokeWidth="8"
            strokeLinejoin="round"
            style={{ paintOrder: 'stroke fill' }}
          >
            {upper}
          </text>

          {/* Whisper-soft offset red highlight glint behind bottom-right edge */}
          <text
            x="1.2"
            y="65.2"
            fontFamily="'Glyptic DJR', 'Glyptic', 'Cinzel', Georgia, serif"
            fontWeight="900"
            fontSize="66"
            letterSpacing="6"
            fill="url(#guatyesRedGlint)"
          >
            {upper}
          </text>

          {/* Primary white-to-grey vertical gradient face */}
          <text
            x="0"
            y="64"
            fontFamily="'Glyptic DJR', 'Glyptic', 'Cinzel', Georgia, serif"
            fontWeight="900"
            fontSize="66"
            letterSpacing="6"
            fill="url(#guatyesWhiteGrey)"
          >
            {upper}
          </text>

          {/* Faint crimson specular kiss across the mid-lower glyphs */}
          <text
            x="0"
            y="64"
            fontFamily="'Glyptic DJR', 'Glyptic', 'Cinzel', Georgia, serif"
            fontWeight="900"
            fontSize="66"
            letterSpacing="6"
            fill="url(#guatyesRedGlint)"
            style={{ mixBlendMode: 'screen' }}
          >
            {upper}
          </text>

          {/* Thin metallic pinstripe with subtle crimson center spark */}
          <path
            d="M4 83 L176 83 L188 77 L200 83 L372 83"
            stroke="url(#guatyesMetalRule)"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <polygon
            points="188,77 193.5,83 188,89 182.5,83"
            fill="#E4E4E7"
            stroke="#DC2626"
            strokeWidth="0.9"
          />
        </svg>
      </span>
    </span>
  );
}
