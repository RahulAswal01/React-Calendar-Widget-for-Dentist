import { useEffect, useState } from "react";
import "./App.css";

const createDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDateKey = (dateKey) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const formatDateLabel = (dateKey) =>
  parseDateKey(dateKey).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatMonthLabel = (date) =>
  date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

const createInitialAppointments = (today) => {
  const currentKey = createDateKey(today);
  const secondKey = createDateKey(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + 4),
  );
  const thirdKey = createDateKey(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + 11),
  );

  return [
    {
      id: 1,
      date: currentKey,
      time: "09:00",
      patient: "Mina Patel",
      type: "Cleaning",
      notes: "Routine hygiene visit",
    },
    {
      id: 2,
      date: secondKey,
      time: "13:30",
      patient: "Liam Chen",
      type: "Root Canal",
      notes: "Consultation prepared",
    },
    {
      id: 3,
      date: thirdKey,
      time: "15:00",
      patient: "Nadia Ortiz",
      type: "Orthodontics",
      notes: "Follow-up advanced plan",
    },
  ];
};

const sanitizeText = (value) =>
  String(value)
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\s+/g, " ")
    .trim();

function App() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(createDateKey(today));
  const [appointments, setAppointments] = useState(() =>
    createInitialAppointments(today),
  );
  const [loading, setLoading] = useState(false);
  const [formState, setFormState] = useState({
    patient: "",
    time: "",
    type: "Consultation",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusMessage, setStatusMessage] = useState(
    "Select any day to review clinic appointments.",
  );

  useEffect(() => {
    if (!loading) {
      return undefined;
    }

    const timer = window.setTimeout(() => setLoading(false), 600);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const calendarDays = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);
    const startDay = firstOfMonth.getDay();
    const totalDays = lastOfMonth.getDate();
    const days = [];

    for (let index = 0; index < startDay; index += 1) {
      const prevDate = new Date(year, month, index - startDay + 1);
      days.push({ date: prevDate, isCurrentMonth: false });
    }

    for (let day = 1; day <= totalDays; day += 1) {
      const currentDate = new Date(year, month, day);
      days.push({ date: currentDate, isCurrentMonth: true });
    }

    while (days.length % 7 !== 0) {
      const nextDate = new Date(
        year,
        month + 1,
        days.length - totalDays - startDay + 1,
      );
      days.push({ date: nextDate, isCurrentMonth: false });
    }

    return days;
  };

  const dayAppointments = appointments.filter(
    (appointment) => appointment.date === selectedDate,
  );
  const filteredAppointments = dayAppointments.filter((appointment) => {
    const query = searchTerm.toLowerCase();
    return [
      appointment.patient,
      appointment.type,
      appointment.notes,
      appointment.time,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  const handleDateSelection = (dateKey) => {
    setLoading(true);
    setSelectedDate(dateKey);
    setViewDate(
      new Date(
        parseDateKey(dateKey).getFullYear(),
        parseDateKey(dateKey).getMonth(),
        1,
      ),
    );
    setStatusMessage(`Viewing schedule for ${formatDateLabel(dateKey)}.`);
    console.log("[Analytics] User interacted with React Calendar Widget");
  };

  const handleMonthChange = (direction) => {
    setLoading(true);
    setViewDate(
      new Date(viewDate.getFullYear(), viewDate.getMonth() + direction, 1),
    );
    setStatusMessage(
      direction > 0 ? "Showing next month." : "Showing previous month.",
    );
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormState((previous) => ({ ...previous, [name]: value }));
    if (errors[name]) {
      setErrors((previous) => ({ ...previous, [name]: "" }));
    }
  };

  const handleAppointmentSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!formState.patient.trim()) {
      nextErrors.patient = "Patient name is required.";
    }

    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(formState.time)) {
      nextErrors.time = "Use a 24-hour time such as 09:00.";
    }

    if (!formState.type.trim()) {
      nextErrors.type = "Appointment type is required.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatusMessage("Please correct the highlighted fields before saving.");
      return;
    }

    setLoading(true);
    setStatusMessage("Saving appointment...");

    window.setTimeout(() => {
      const sanitizedAppointment = {
        id: Date.now(),
        date: selectedDate,
        time: formState.time,
        patient: sanitizeText(formState.patient),
        type: sanitizeText(formState.type),
        notes: sanitizeText(formState.notes),
      };

      setAppointments((previous) => [sanitizedAppointment, ...previous]);
      setFormState({ patient: "", time: "", type: "Consultation", notes: "" });
      setErrors({});
      setStatusMessage(
        `Appointment saved for ${formatDateLabel(selectedDate)}.`,
      );
      console.log("[Analytics] User interacted with React Calendar Widget");
    }, 600);
  };

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <div>
          <p className="eyebrow">Dental operations</p>
          <h1>Clinic calendar widget</h1>
          <p className="hero-copy">
            Organize appointments with a resilient, keyboard-friendly view
            designed for fast floor staff use.
          </p>
        </div>
        <div className="status-card" aria-live="polite">
          <span className="status-indicator" aria-hidden="true" />
          <p>{statusMessage}</p>
        </div>
      </header>

      <main className="content-grid">
        <section className="calendar-card" aria-labelledby="calendar-heading">
          <div className="card-header">
            <div>
              <p className="eyebrow">Schedule</p>
              <h2 id="calendar-heading">{formatMonthLabel(viewDate)}</h2>
            </div>
            <div
              className="month-nav"
              role="group"
              aria-label="Month navigation"
            >
              <button
                type="button"
                className="nav-button"
                onClick={() => handleMonthChange(-1)}
                aria-label="View previous month"
              >
                ←
              </button>
              <button
                type="button"
                className="nav-button"
                onClick={() => handleMonthChange(1)}
                aria-label="View next month"
              >
                →
              </button>
            </div>
          </div>

          <div className="weekday-row" role="row" aria-label="Weekdays">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <span key={day} className="weekday" role="columnheader">
                {day}
              </span>
            ))}
          </div>

          <div className="day-grid" role="grid" aria-label="Calendar days">
            {calendarDays().map((item, index) => {
              const dateKey = createDateKey(item.date);
              const isActive = dateKey === selectedDate;
              const hasAppointment = appointments.some(
                (appointment) => appointment.date === dateKey,
              );

              return (
                <button
                  key={`${dateKey}-${index}`}
                  type="button"
                  className={`day-button ${item.isCurrentMonth ? "" : "inactive"} ${isActive ? "selected" : ""}`}
                  onClick={() => handleDateSelection(dateKey)}
                  aria-label={`Select ${formatDateLabel(dateKey)}`}
                >
                  <span>{item.date.getDate()}</span>
                  {hasAppointment ? (
                    <span className="dot" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="loading-row" role="status" aria-live="polite">
              <span className="spinner" aria-hidden="true" />
              <span>Synchronizing schedule...</span>
            </div>
          ) : null}
        </section>

        <section className="detail-card" aria-labelledby="details-heading">
          <div className="card-header">
            <div>
              <p className="eyebrow">Selected day</p>
              <h2 id="details-heading">{formatDateLabel(selectedDate)}</h2>
            </div>
          </div>

          <label className="search-field" htmlFor="appointment-search">
            <span className="sr-only">Search appointments</span>
            <input
              id="appointment-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search patient or note"
              aria-label="Search appointments"
            />
          </label>

          <div
            className="appointments-list"
            aria-label="Appointments for selected day"
          >
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((appointment) => (
                <article key={appointment.id} className="appointment-item">
                  <div>
                    <p className="appointment-time">{appointment.time}</p>
                    <h3>{appointment.patient}</h3>
                    <p className="appointment-meta">{appointment.type}</p>
                    <p className="appointment-notes">
                      {appointment.notes || "No additional notes."}
                    </p>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty-state">
                No data found for this day or search term.
              </p>
            )}
          </div>

          <form
            className="form-card"
            onSubmit={handleAppointmentSubmit}
            noValidate
          >
            <div className="card-header compact">
              <div>
                <p className="eyebrow">Add appointment</p>
                <h3>New booking</h3>
              </div>
            </div>

            <label className="field">
              <span>Patient name</span>
              <input
                type="text"
                name="patient"
                value={formState.patient}
                onChange={handleFormChange}
                className={errors.patient ? "input-error" : ""}
                aria-invalid={Boolean(errors.patient)}
                aria-describedby={errors.patient ? "patient-error" : undefined}
              />
              {errors.patient ? (
                <span id="patient-error" className="error-text">
                  {errors.patient}
                </span>
              ) : null}
            </label>

            <label className="field">
              <span>Appointment time</span>
              <input
                type="text"
                name="time"
                value={formState.time}
                onChange={handleFormChange}
                className={errors.time ? "input-error" : ""}
                aria-invalid={Boolean(errors.time)}
                aria-describedby={errors.time ? "time-error" : undefined}
                placeholder="09:00"
              />
              {errors.time ? (
                <span id="time-error" className="error-text">
                  {errors.time}
                </span>
              ) : null}
            </label>

            <label className="field">
              <span>Type</span>
              <input
                type="text"
                name="type"
                value={formState.type}
                onChange={handleFormChange}
                className={errors.type ? "input-error" : ""}
                aria-invalid={Boolean(errors.type)}
                aria-describedby={errors.type ? "type-error" : undefined}
              />
              {errors.type ? (
                <span id="type-error" className="error-text">
                  {errors.type}
                </span>
              ) : null}
            </label>

            <label className="field">
              <span>Notes</span>
              <textarea
                name="notes"
                value={formState.notes}
                onChange={handleFormChange}
                rows="3"
                placeholder="Add treatment notes"
              />
            </label>

            <button type="submit" className="submit-button">
              Save appointment
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default App;
