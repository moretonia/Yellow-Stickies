import { useNotes } from '@/app/contexts/NotesContext';

import React, { useState } from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  Platform,
  PanResponder,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const NOTE_WIDTH = Math.min(width - 40, 400);

export default function StickyNotesScreen() {
  const { notes, addNote, deleteNote, canAddMore } = useNotes();
  const [inputText, setInputText] = useState('');
  const [showInput, setShowInput] = useState(false);
  const insets = useSafeAreaInsets();

  const handleAddNote = () => {
    if (inputText.trim() && canAddMore) {
      const success = addNote(inputText);
      if (success) {
        setInputText('');
        setShowInput(false);
        Keyboard.dismiss();
      }
    }
  };

  const handlePressAdd = () => {
    if (canAddMore) {
      setShowInput(true);
    }
  };

  const handleCancelInput = () => {
    setShowInput(false);
    setInputText('');
    Keyboard.dismiss();
  };

  return (
    <View style={styles.backgroundContainer}>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom,
          },
        ]}
      >
        <View style={styles.notesContainer}>
          {notes.map((note, index) => (
            <NoteItem
              key={note.id}
              note={note}
              index={index}
              position={index}
              onDelete={() => deleteNote(note.id)}
            />
          ))}

          {showInput && canAddMore && (
            <View style={[styles.stickyNote, { transform: [{ rotate: '-1deg' }] }]}>
              <TextInput
                style={styles.noteInput}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Write your note..."
                placeholderTextColor="rgba(0, 0, 0, 0.3)"
                maxLength={60}
                autoFocus
                onSubmitEditing={handleAddNote}
                returnKeyType="done"
                multiline={false}
              />
              <View style={styles.inputActions}>
                <TouchableOpacity onPress={handleCancelInput} style={styles.cancelButton}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleAddNote}
                  style={[styles.addButton, !inputText.trim() && styles.addButtonDisabled]}
                  disabled={!inputText.trim()}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {!showInput && canAddMore && (
            <TouchableOpacity style={styles.addNoteButton} onPress={handlePressAdd}>
              <Text style={styles.addNoteButtonText}>+ Add Note</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

interface NoteItemProps {
  note: { id: string; text: string };
  index: number;
  position: number;
  onDelete: () => void;
}

function NoteItem({ note, index, position, onDelete }: NoteItemProps) {
  const translateX = new Animated.Value(0);
  const opacity = new Animated.Value(1);

  const rotations = ['-2deg', '1deg', '-1deg', '2deg', '-1.5deg'];
  const rotation = rotations[index % rotations.length];

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > 10;
    },
    onPanResponderMove: (_, gestureState) => {
      if (gestureState.dx < 0) {
        translateX.setValue(gestureState.dx);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -100) {
        Animated.parallel([
          Animated.timing(translateX, {
            toValue: -500,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => {
          onDelete();
        });
      } else {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          friction: 8,
        }).start();
      }
    },
  });

  return (
    <View style={[styles.noteWrapper, position === 0 && styles.firstNoteWrapper]}>
      <Animated.View
        style={[
          styles.stickyNote,
          {
            transform: [{ rotate: rotation }, { translateX }],
            opacity,
          },
        ]}
        {...panResponder.panHandlers}
      >
        <Text style={styles.noteText} numberOfLines={2}>{note.text}</Text>
      </Animated.View>
      <Text style={styles.swipeHint}>← Swipe left to delete</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backgroundContainer: {
    flex: 1,
    backgroundColor: '#F5F5F0',
  },
  container: {
    flex: 1,
  },
  notesContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  noteWrapper: {
    marginBottom: 20,
    alignItems: 'center',
  },
  firstNoteWrapper: {
    marginTop: 60,
  },
  stickyNote: {
    width: NOTE_WIDTH,
    backgroundColor: '#FFE680',
    padding: 20,
    paddingTop: 24,
    borderRadius: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    minHeight: 80,
    justifyContent: 'center',
  },
  noteText: {
    fontSize: 36,
    lineHeight: 48,
    color: '#333',
    fontWeight: '700' as const,
    fontFamily: Platform.select({
      ios: 'Bradley Hand',
      android: 'casual',
      default: 'cursive',
    }),
  },

  swipeHint: {
    marginTop: 8,
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic' as const,
  },
  addNoteButton: {
    width: NOTE_WIDTH,
    height: 80,
    backgroundColor: '#FFF9E6',
    borderRadius: 2,
    borderWidth: 2,
    borderColor: '#FFE680',
    borderStyle: 'dashed' as const,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 10,
  },
  addNoteButtonText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600' as const,
  },
  noteInput: {
    fontSize: 18,
    lineHeight: 28,
    color: '#333',
    fontFamily: Platform.select({
      ios: 'Bradley Hand',
      android: 'casual',
      default: 'cursive',
    }),
    minHeight: 60,
  },
  inputActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 12,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600' as const,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  addButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '700' as const,
  },
});
