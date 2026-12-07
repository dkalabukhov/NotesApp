import { useState } from 'react';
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
  onSave: (title: string, content: string) => Promise<void>;
};

export function NoteModal({
  visible,
  onClose,
  onSave
}: NoteModalProps) {
  const [title, setTitle] = useState<string>('')
  const [content, setContent] = useState<string>('')


  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Новая заметка</Text>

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
          style={styles.saveButton}
          onPress={async () => {
            if (title.trim() === '') {
                Alert.alert('Нельзя создать заметку с пустым заголовком')
                return
            }
            try {
                await onSave(title.trim(), content)
                setTitle('')
                setContent('')
            } catch(err) {
                Alert.alert('Не удалось сохранить заметку');
                console.error('Ошибка сохранения заметки: ', err);
            }

        }}>
          <Text style={styles.saveButtonText}>
            Сохранить
          </Text>
        </Pressable>

        <Pressable onPress={onClose}>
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
