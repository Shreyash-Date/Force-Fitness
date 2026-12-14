import { useEffect, useId, useRef, useState } from 'react';

export default function SelectMenu({
  id,
  value,
  options,
  onChange,
  buttonClassName = '',
  menuClassName = '',
  menuAlign = 'left',
  size = 'md',
  ariaLabel,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const reactId = useId();
  const baseId = id || `select-${reactId}`;
  const listboxId = `${baseId}-listbox`;

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'object' && opt !== null
      ? { value: opt.value, label: opt.label }
      : { value: opt, label: String(opt) }
  );

  const selectedIndex = normalizedOptions.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? normalizedOptions[selectedIndex] : normalizedOptions[0];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen]);

  const openMenu = () => {
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  };

  const handleSelect = (optValue) => {
    onChange(optValue);
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  const handleTriggerKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % normalizedOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + normalizedOptions.length) % normalizedOptions.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHighlightedIndex(normalizedOptions.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const chosen = normalizedOptions[highlightedIndex];
      if (chosen) handleSelect(chosen.value);
    }
  };

  const itemSizeClass = size === 'sm' ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-sm';
  const activeOptionId = isOpen && normalizedOptions[highlightedIndex] ? `${baseId}-opt-${highlightedIndex}` : undefined;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        aria-label={ariaLabel}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`flex items-center justify-between gap-2 text-left cursor-pointer ${buttonClassName}`}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : ''}</span>
        <svg
          aria-hidden="true"
          className={`w-4 h-4 shrink-0 text-gray-600 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-black' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute top-full mt-1.5 z-50 min-w-full w-max max-w-[calc(100vw-2rem)] bg-white border border-gray-200 rounded-2xl shadow-xl p-1.5 space-y-0.5 max-h-60 overflow-y-auto animate-fadeIn ${
            menuAlign === 'right' ? 'right-0' : 'left-0'
          } ${menuClassName}`}
        >
          {normalizedOptions.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={String(opt.value)}
                id={`${baseId}-opt-${idx}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => handleSelect(opt.value)}
                className={`${itemSizeClass} rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-black text-white font-bold'
                    : isHighlighted
                      ? 'bg-cream text-dark font-medium'
                      : 'text-dark font-medium hover:bg-cream'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <span aria-hidden="true" className="text-xs font-black shrink-0">
                    ✓
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
