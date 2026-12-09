interface GlobalLoaderProps {
  label?: string;
  detail?: string;
}

const spokeColors = [
  "#16A928",
  "#20B63A",
  "#38BD4E",
  "#62CA72",
  "#80D48D",
  "#9CDEA6",
  "#B8E8C0",
  "#D2EED8",
];

export function GlobalLoader({
  label = "Loading portal",
  detail = "Getting the latest workforce information",
}: GlobalLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[280px] w-full flex-col items-center justify-center px-6 py-12 text-center"
    >
      <div
        aria-hidden="true"
        className="relative size-16 animate-spin motion-reduce:animate-none"
      >
        {spokeColors.map((color, index) => (
          <span
            key={color}
            className="absolute left-1/2 top-0 h-4 w-2 -translate-x-1/2 rounded-full"
            style={{
              backgroundColor: color,
              transform: `translateX(-50%) rotate(${index * 45}deg)`,
              transformOrigin: "50% 32px",
            }}
          />
        ))}
      </div>

      <p className="mt-5 text-sm font-semibold text-[#18302B]">{label}</p>
      <p className="mt-1 text-sm text-[#64736D]">{detail}</p>
    </div>
  );
}
