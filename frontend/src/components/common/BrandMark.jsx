export function BrandMark({ size = 34, inverted = false }) {
  const leafDark = inverted ? "#ffffff" : "#124030";
  const leafLight = inverted ? "#a7d7be" : "#277d5c";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M18 31C10.5 29.2 6 22.8 6 14.5C6 9.8 8.4 6.2 12.2 5C15.5 9.2 17.5 14.8 18 22V31Z"
        fill={leafDark}
      />
      <path
        d="M18 31C25.5 29.2 30 22.8 30 14.5C30 9.8 27.6 6.2 23.8 5C20.5 9.2 18.5 14.8 18 22V31Z"
        fill={leafLight}
      />
      <circle cx="18" cy="11" r="2.2" fill={inverted ? "#124030" : "#ffffff"} />
    </svg>
  );
}
