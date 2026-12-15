import { useState, type SubmitEvent } from "react";

function App() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("french");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const res = await fetch("/api/translate", {
      method: "POST",
      body: JSON.stringify({ text, language }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(data);
      return;
    }

    console.log(data);
  }

  return (
    <main>
      <h1>PollyGlot</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="text">Text to translate</label>
          <br />
          <textarea
            id="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="language">Language</label>
          <br />
          <select
            id="language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option value="french">French</option>
            <option value="spanish">Spanish</option>
            <option value="japanese">Japanese</option>
          </select>
        </div>

        <button type="submit">Translate</button>
      </form>
    </main>
  );
}

export default App;
