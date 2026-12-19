export function BrandLogo() {
  return (
    <svg
      role="img"
      aria-label="HuDe — Human Debugger"
      viewBox="0 0 420 100"
      className="h-10 w-40 shrink-0"
    >
      <text
        x="210"
        y="48"
        textAnchor="middle"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="48"
        fontWeight="700"
      >
        <tspan fill="#54f2f2">&lt;</tspan>
        <tspan fill="#fcfcfc">HuDe</tspan>
        <tspan fill="#54f2f2"> /&gt;</tspan>
      </text>
      <text
        x="210"
        y="83"
        textAnchor="middle"
        fill="#5eb1bf"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="12"
        fontWeight="600"
        letterSpacing="4"
      >
        HUMAN DEBUGGER
      </text>
    </svg>
  );
}
