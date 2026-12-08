"use client";

export default function JourneyName() {
  return (
    <span
      className="journey-name"
      contentEditable
      spellCheck={false}
      suppressContentEditableWarning
      onFocus={(event) => {
        if (event.currentTarget.textContent === "your name here") {
          event.currentTarget.textContent = "";
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.textContent?.trim()) {
          event.currentTarget.textContent = "your name here";
        }
      }}
    >
      your name here
    </span>
  );
}
