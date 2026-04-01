import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import './App.css';

function App() {
  const [noteContent, setNoteContent] = useState('');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchNotes = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'notes'));
      const notesList = [];
      querySnapshot.forEach((doc) => {
        notesList.push({ id: doc.id, ...doc.data() });
      });
      // Sort by timestamp (newest first)
      notesList.sort((a, b) => b.timestamp?.toDate() - a.timestamp?.toDate());
      setNotes(notesList);
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  useEffect(() => {
    fetchNotes();
    // eslint-disable-next-line
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) {
      alert('Please enter a note');
      return;
    }
    
    setLoading(true);
    
    try {
      await addDoc(collection(db, 'notes'), {
        noteContent: noteContent,
        timestamp: new Date()
      });
      
      setNoteContent('');
      await fetchNotes();
      alert('Note saved successfully!');
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Error saving note. Check console.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial' }}>
      <h1 style={{ textAlign: 'center', color: '#333' }}>Cloud Notes App</h1>
      <h3 style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>Frontend + Backend</h3>
      
      <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h2>Quick Notes</h2>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <input
              type="text"
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Log a quick note..."
              style={{ 
                width: '100%', 
                padding: '12px', 
                border: '1px solid #ddd', 
                borderRadius: '4px',
                fontSize: '16px'
              }}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              padding: '10px 24px', 
              backgroundColor: '#007bff', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            {loading ? 'Saving...' : 'Push'}
          </button>
        </form>
      </div>

      <hr />

      <h2>Notes Record</h2>
      {notes.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666' }}>No notes found. Add a note above.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#007bff', color: 'white' }}>
              <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>NOTE CONTENT</th>
              <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>TIMESTAMP</th>
             </tr>
          </thead>
          <tbody>
            {notes.map((note, index) => (
              <tr key={note.id} style={{ backgroundColor: index % 2 === 0 ? '#f9f9f9' : 'white' }}>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{note.noteContent}</td>
                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                  {note.timestamp ? new Date(note.timestamp.toDate()).toLocaleString() : 'No date'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;