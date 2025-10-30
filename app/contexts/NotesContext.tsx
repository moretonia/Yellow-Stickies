import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export interface Note {
  id: string;
  text: string;
  createdAt: number;
}

const STORAGE_KEY = '@sticky_notes';
const MAX_NOTES = 3;

export const [NotesProvider, useNotes] = createContextHook(() => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setNotes(parsed);
      }
    } catch (error) {
      console.error('Failed to load notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveNotes = async (newNotes: Note[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newNotes));
      setNotes(newNotes);
    } catch (error) {
      console.error('Failed to save notes:', error);
    }
  };

  const addNote = (text: string) => {
    if (notes.length >= MAX_NOTES) {
      return false;
    }
    
    const newNote: Note = {
      id: Date.now().toString(),
      text: text.trim(),
      createdAt: Date.now(),
    };
    
    const updatedNotes = [...notes, newNote];
    saveNotes(updatedNotes);
    return true;
  };

  const deleteNote = (id: string) => {
    const updatedNotes = notes.filter(note => note.id !== id);
    saveNotes(updatedNotes);
  };

  return {
    notes,
    isLoading,
    addNote,
    deleteNote,
    canAddMore: notes.length < MAX_NOTES,
    remainingSlots: MAX_NOTES - notes.length,
  };
});
