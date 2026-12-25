import { useEffect, useState } from 'react';
import type { Note } from '../../preload';

export function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState('');
  const load = () => window.api.listNotes().then(setNotes);

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!text.trim()) return;
    await window.api.addNote(text);
    setText('');
    await load();
  };

  return (
    <main>
      <h1>{{PROJECT_NAME}}</h1>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={add}>Guardar</button>
      <ul>
        {notes.map((n) => (
          <li key={n.id}>{n.text}</li>
        ))}
      </ul>
    </main>
  );
}
