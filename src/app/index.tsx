import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function Index() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const handleSave = () => {
    if (title.trim() === '') {
      return
    }

    const result = {
      title: title.trim(),
      content: content.trim(),
    }

    setTitle('')
    setContent('')

    console.log(result)
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Мои заметки</Text>

      <View>
        <TextInput
          placeholder="Заголовок заметки"
          value={title}
          onChangeText={setTitle}
        />

        <TextInput
          placeholder="Введите заметку..."
          value={content}
          onChangeText={setContent}
          multiline
        />

        <Pressable onPress={handleSave}>
          <Text>Сохранить</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  }
});
