import React from "react";

interface CustomRadioProps {
  id: number;
  label: string;
  date: string;
  /** Full date read out by screen readers, e.g. "Wednesday 23 December 2026" */
  fullDate: string;
  selected: boolean;
  onSelect: () => void;
  unavailable: boolean;
}

const CustomRadio: React.FC<CustomRadioProps> = ({
  id,
  label,
  date,
  fullDate,
  selected,
  onSelect,
  unavailable,
}) => (
  <label
    className={`relative flex flex-col items-center py-1 ${
      unavailable ? "cursor-not-allowed" : "cursor-pointer"
    }`}
  >
    <input
      type="radio"
      checked={selected}
      onChange={onSelect}
      value={id}
      name="day-radio"
      className="peer sr-only"
      disabled={unavailable}
      aria-label={fullDate}
    />
    <span
      className={`
        rounded-full shadow-md w-[52px] h-[52px] sm:w-[65px] sm:h-[65px] border flex justify-center items-center
        text-xl sm:text-2xl font-semibold transition-all duration-200
        peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2
        ${unavailable
          ? "bg-gray-100 border-gray-200 text-gray-500 line-through"
          : selected
            ? "bg-black border-black text-white"
            : "bg-white border-gray-200 text-gray-900 hover:border-black"
        }
      `}
    >
      {date}
    </span>
    <span className={`mt-2 font-medium ${selected ? "text-black" : "text-gray-600"}`}>
      {label}
    </span>
  </label>
);

export default CustomRadio;
