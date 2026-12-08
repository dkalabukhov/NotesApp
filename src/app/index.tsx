
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { NoteModal } from '@/components/NoteModal';
import { createNote, deleteNote, getNotes, setNotePinned, updateNote, type Note } from '@/database/db';

export default function Index() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const insets = useSafeAreaInsets();

  const handleSave = async (
    title: string,
    content: string,
    id?: number
  ): Promise<void> => {
    if (id !== undefined) {
      await updateNote(id, title, content)
    } else {
      await createNote(title, content);
    }

    const newNotes = await getNotes();
    setNotes(newNotes);
    setEditingNote(null)
    setIsModalVisible(false);
  };

  const handleDelete = (id: number): void => {
    const deleteNoteAfterConfirm = async (): Promise<void> => {
      try {
        await deleteNote(id);
        const newNotes = await getNotes();
        setNotes(newNotes);
      } catch (err) {
        Alert.alert('Ошибка!', 'Не удалось удалить заметку')
        console.error('Ошибка удаления заметки:', err);
      }
    }

    Alert.alert('Удалить?', 'Подтвердите удаление:', [
      { text: 'Отменить', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: deleteNoteAfterConfirm }
    ])

  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
    setEditingNote(null);
  };

  const handleTogglePin = async (note: Note): Promise<void> => {
    const pinned = !note.pinned
    try {
      await setNotePinned(note.id, pinned)
      const newNotes = await getNotes()
      setNotes(newNotes)
    } catch (err) {
      Alert.alert('Ошибка!', 'Не удалось изменить статус закрепления заметки');
      console.error('Ошибка закрепления заметки: ', err);
    }
  };

  useEffect(() => {
    async function loadNotes() {
      try {
        const data = await getNotes();
        setNotes(data);
      } catch (error) {
        console.error('Ошибка загрузки заметок:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadNotes();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Мои заметки</Text>

      {notes.length === 0 ? (
        <Text style={styles.emptyText}>
          Пока нет заметок
        </Text>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <Pressable
              style={styles.note}
              onPress={() => {
                setEditingNote(item)
                setIsModalVisible(true)
              }}
            >
              <View style={styles.noteContent}>
                <Text style={styles.noteTitle}>
                  {item.title}
                </Text>

                <Text style={styles.noteText}>
                  {item.content}
                </Text>
              </View>

              <Pressable
                style={styles.pinButton}
                onPress={(e) => {
                  e.stopPropagation();
                  handleTogglePin(item);
                }}
              >
                <Text style={styles.pinButtonText}>
                  {item.pinned ? 'Открепить' : 'Закрепить'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.deleteButton}
                onPress={(e) => {
                  e.stopPropagation()
                  handleDelete(item.id)
                }}
              >
                <Text style={styles.deleteButtonText}>
                  Удалить
                </Text>
              </Pressable>
            </Pressable>
          )}
        />
      )}
      <Pressable
        style={[
          styles.addButton,
          { bottom: insets.bottom + 20 },
        ]}
        onPress={() => {
          setEditingNote(null)
          setIsModalVisible(true)
        }}
      >
        <Text style={styles.addButtonText}>+</Text>
      </Pressable>

      <NoteModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        onSave={handleSave}
        note={editingNote}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
  },
  note: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#f2f2f2',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  noteContent: {
    flex: 1,
    marginRight: 12,
  },

  noteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  noteText: {
    fontSize: 15,
  },

  deleteButton: {
    backgroundColor: '#fee2e2',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  deleteButtonText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '600',
  },
  addButton: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 32,
  },
  pinButton: {
    backgroundColor: '#dbeafe',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  pinButtonText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '600',
  },
});
