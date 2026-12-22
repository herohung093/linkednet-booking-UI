import React from "react";
import moment from "moment";
import { User, Users } from "lucide-react";

export interface TimeSlot {
  time: string;
  staff: number[];
}

interface TimeSlotGroupProps {
  title: string;
  icon: React.ReactNode;
  slots: TimeSlot[];
  selectedTime: string | null;
  isGroupBooking: boolean;
  onSelect: (slot: TimeSlot) => void;
}

const TimeSlotGroup: React.FC<TimeSlotGroupProps> = ({
  title,
  icon,
  slots,
  selectedTime,
  isGroupBooking,
  onSelect,
}) => {
  if (slots.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {slots.map((slot) => {
          const isFull = slot.staff.length === 0;
          const isSelected = selectedTime === slot.time;
          return (
            <button
              key={slot.time}
              type="button"
              onClick={() => onSelect(slot)}
              disabled={isFull}
              aria-pressed={isSelected}
              className={`
                relative px-4 py-3 rounded-xl text-center transition-all
                ${isSelected
                  ? "bg-black text-white shadow-lg"
                  : isFull
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed opacity-50 line-through"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }
              `}
            >
              <span className="text-sm font-medium">
                {moment(slot.time, "HH:mm").format("h:mm A")}
              </span>

              {/* Different icons for group and individual bookings */}
              {!isFull && (
                <span
                  className={`absolute -top-2 -right-2 flex items-center justify-center w-6 h-6 rounded-full ${
                    isGroupBooking ? "bg-green-100" : "bg-blue-100"
                  }`}
                >
                  {isGroupBooking ? (
                    <Users className="w-3 h-3 text-green-600" />
                  ) : (
                    <User className="w-3 h-3 text-blue-600" />
                  )}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TimeSlotGroup;
