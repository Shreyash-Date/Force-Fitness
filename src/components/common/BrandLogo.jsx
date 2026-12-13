export default function BrandLogo({ size = 'lg', mutedSubtitle = false }) {
  const topClass =
    size === 'sm'
      ? 'text-[1.8rem] tracking-[2px] text-black'
      : mutedSubtitle
        ? 'text-[2rem] tracking-[2px] text-black'
        : 'text-[2rem] tracking-[2px]';

  const bottomClass =
    size === 'sm'
      ? 'text-[1.2rem] tracking-[3px] text-gray-700 opacity-80'
      : mutedSubtitle
        ? 'text-[1.4rem] tracking-[3px] text-gray-700 opacity-80'
        : 'text-[1.4rem] tracking-[3px] opacity-80';

  return (
    <div className="flex flex-col leading-[1.1] font-black md:font-semibold font-['Impact','Haettenschweiler','Arial_Narrow_Bold',sans-serif]">
      <span className={topClass}>Force</span>
      <span className={bottomClass}>Fitness</span>
    </div>
  );
}
