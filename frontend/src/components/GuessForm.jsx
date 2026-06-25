import { useState } from "react";

export default function GuessForm({ onGuess, disabled }) {
  const [value, setValue] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const n = Number(value);
    if (!value || Number.isNaN(n)) return;
    onGuess(n);
    setValue("");
  };

  return (
    <form className="guess-form" onSubmit={submit}>
      <input
        type="number"
        min="1"
        max="100"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter 1–100"
      />
      <button type="submit" className="btn" className="btn-primary" disabled={disabled}>
        Guess
      </button>
    </form>
  );
}
