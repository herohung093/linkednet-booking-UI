import moment from "moment";

export interface BusinessStatus {
  isOpen: boolean;
  label: string;
}

type Hours = Pick<BusinessHours, "dayOfWeek" | "openingTime" | "closingTime"> & {
  dayOff?: boolean;
};

const at = (day: moment.Moment, time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return day.clone().startOf("day").set({ hour, minute });
};

/** Works out whether the store is open at `now`, and otherwise when it next opens. */
export const getBusinessStatus = (
  businessHours: Hours[],
  now: moment.Moment = moment()
): BusinessStatus => {
  const hoursFor = (day: moment.Moment) => {
    const hours = businessHours.find(
      (entry) => entry.dayOfWeek.toUpperCase() === day.format("dddd").toUpperCase()
    );
    const isWorkingDay =
      hours &&
      !hours.dayOff &&
      /^\d/.test(hours.openingTime ?? "") &&
      /^\d/.test(hours.closingTime ?? "");
    return isWorkingDay ? hours : null;
  };

  const today = hoursFor(now);
  if (today && now.isBetween(at(now, today.openingTime), at(now, today.closingTime), undefined, "[)")) {
    return {
      isOpen: true,
      label: `Open until ${at(now, today.closingTime).format("h:mm A")}`,
    };
  }

  for (let offset = 0; offset <= 7; offset++) {
    const day = now.clone().add(offset, "days");
    const hours = hoursFor(day);
    if (!hours) continue;
    const opening = at(day, hours.openingTime);
    if (!opening.isAfter(now)) continue;
    const when = offset === 0 ? "today" : offset === 1 ? "tomorrow" : day.format("dddd");
    return { isOpen: false, label: `Closed · Opens ${opening.format("h:mm A")} ${when}` };
  }

  return { isOpen: false, label: "Currently Closed" };
};
