import { useState, useEffect } from "react";
import { db } from "./firebase";
import { collection, addDoc, getDocs, deleteDoc, doc } from "firebase/firestore";
import "./App.css";

function App() {
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  
  const notesCollection = collection(db, "notes");

  // CREATE - Add a new note
  const addNote = async () => {
    if (note.trim() === "") return;
    
    await addDoc(notesCollection, {
      text: note,
      createdAt: new Date()
    });
    
    setNote("");
    fetchNotes();
  };

  // READ - Fetch all notes
  const fetchNotes = async () => {
    const data = await getDocs(notesCollection);
    setNotes(data.docs.map((doc) => ({ 
      ...doc.data(), 
      id: doc.id 
    })));
  };

  // DELETE - Remove a note
  const deleteNote = async (id) => {
    const noteDoc = doc(db, "notes", id);
    await deleteDoc(noteDoc);
    fetchNotes();
  };

  // Load notes when component mounts
  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <div className="container">
      <h1>Frontend vs Backend Demo</h1>
      
      <div className="input-section">
        <input 
          type="text" 
          placeholder="Enter a note..." 
          value={note} 
          onChange={(e) => setNote(e.target.value)} 
        />
        <button onClick={addNote}>Add Note</button>
      </div>
      
      <div className="notes">
        {notes.map((n) => (
          <div className="note" key={n.id}>
            <p>{n.text}</p>
            <button onClick={() => deleteNote(n.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;