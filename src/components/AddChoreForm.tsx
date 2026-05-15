import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface Props {
  onAdd: (name: string, interval: number) => void;
}

export const AddChoreForm: React.FC<Props> = ({ onAdd }) => {
  const [name, setName] = useState('');
  const [interval, setInterval] = useState('');

  const handleAdd = () => {
    const parsedInterval = parseInt(interval, 10);
    if (name.trim() && !isNaN(parsedInterval) && parsedInterval > 0) {
      onAdd(name.trim(), parsedInterval);
      setName('');
      setInterval('');
    } else {
      alert('家事の名称と目標間隔（1日以上）を正しく入力してください');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>新しい家事を追加</Text>
      <TextInput
        style={styles.input}
        placeholder="家事の名称 (例: シーツ洗濯)"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="目標間隔（日数）"
        value={interval}
        onChangeText={setInterval}
        keyboardType="numeric"
      />
      <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
        <Text style={styles.buttonText}>追加</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderColor: '#e9ecef',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#343a40',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ced4da',
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
  },
  addButton: {
    backgroundColor: '#007bff',
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
