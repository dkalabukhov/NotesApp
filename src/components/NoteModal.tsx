import { Note } from '@/database/db';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type NoteModalProps = {
  visible: boolean;
  onClose: () => void;
  onSave: (title: string, content: string, id?: number) => Promise<void>;
  note: Note | null;
};

export function NoteModal({
  visible,
  onClose,
  onSave,
  note
}: NoteModalProps) {
  const [title, setTitle] = useState<string>('')
  const [content, setContent] = useState<string>('')
  const [isSaving, setIsSaving] = useState<boolean>(false)

  useEffect(() => {
    if (note === null) {
      setTitle('')
      setContent('')
    } else {
      const { title, content } = note
      setTitle(title)
      setContent(content)
    }
  }, [note]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => {
        if (!isSaving) {
          onClose();
        }
      }}
    >
      <View style={styles.container}>
        <Text style={styles.title}>
        {note ? 'Редактирование заметки' : 'Новая заметка'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Заголовок заметки"
          onChangeText={setTitle}
          value={title}
        />

        <TextInput
          style={[styles.input, styles.contentInput]}
          placeholder="Введите заметку..."
          multiline
          textAlignVertical="top"
          onChangeText={setContent}
          value={content}
        />

        <Pressable
          style={[
            styles.saveButton,
            isSaving && { opacity: 0.5},
          ]}
          disabled={isSaving}
          onPress={async () => {
            if (title.trim() === '') {
                Alert.alert('Ошибка!', 'Заголовок не может быть пустым')
                return
            }
            try {
                setIsSaving(true)
                if (note === null) {
                  await onSave(title.trim(), content)
                } else {
                  await onSave(title.trim(), content, note.id)
                }

                setTitle('')
                setContent('')
            } catch(err) {
                Alert.alert('Не удалось сохранить заметку');
                console.error('Ошибка сохранения заметки: ', err);
            } finally {
                setIsSaving(false)
            }

        }}>
          <Text style={styles.saveButtonText}>
            Сохранить
          </Text>
        </Pressable>

        <Pressable 
        disabled={isSaving}
        onPress={() => {
          setTitle('')
          setContent('')
          onClose()
        }}>
          <Text style={styles.cancelText}>Отмена</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  contentInput: {
    minHeight: 180,
  },
  saveButton: {
    backgroundColor: '#222',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});
