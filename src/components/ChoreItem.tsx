import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { ChoreWithLastLog } from '../db/queries';

interface Props {
  chore: ChoreWithLastLog;
  onRecord: (id: number) => void;
  onUpdate: (id: number, name: string, interval: number) => void;
  onDelete: (id: number) => void;
}

export const ChoreItem: React.FC<Props> = ({ chore, onRecord, onUpdate, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const [editName, setEditName] = useState(chore.name);
  const [editInterval, setEditInterval] = useState(chore.target_interval_days.toString());

  const handleUpdate = () => {
    const interval = parseInt(editInterval, 10);
    if (editName.trim() && !isNaN(interval) && interval > 0) {
      onUpdate(chore.id, editName.trim(), interval);
      setExpanded(false);
    } else {
      Alert.alert('入力エラー', '正しい名称と間隔を入力してください');
    }
  };

  const isOverdue = chore.days_since_last_done !== null && chore.days_since_last_done > chore.target_interval_days;

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => setExpanded(!expanded)} style={styles.header}>
        <View style={styles.info}>
          <Text style={styles.name}>{chore.name}</Text>
          <Text style={styles.details}>
            目標: {chore.target_interval_days}日 / 経過: {chore.days_since_last_done !== null ? `${chore.days_since_last_done}日` : '未実施'}
          </Text>
          {isOverdue && <Text style={styles.overdue}>⚠️ 目標超過</Text>}
        </View>
        <TouchableOpacity style={styles.recordButton} onPress={() => onRecord(chore.id)}>
          <Text style={styles.recordText}>記録</Text>
        </TouchableOpacity>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.editForm}>
          <TextInput
            style={styles.input}
            value={editName}
            onChangeText={setEditName}
            placeholder="家事の名称"
          />
          <TextInput
            style={styles.input}
            value={editInterval}
            onChangeText={setEditInterval}
            placeholder="目標間隔（日）"
            keyboardType="numeric"
          />
          <View style={styles.actions}>
            <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
              <Text style={styles.actionText}>更新</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(chore.id)}>
              <Text style={styles.actionText}>削除</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  details: {
    color: '#666',
    marginTop: 4,
  },
  overdue: {
    color: '#e74c3c',
    fontSize: 12,
    marginTop: 4,
    fontWeight: 'bold',
  },
  recordButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 16,
  },
  recordText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  editForm: {
    marginTop: 16,
    borderTopWidth: 1,
    borderColor: '#eee',
    paddingTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 10,
    marginBottom: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  updateButton: {
    backgroundColor: '#2ecc71',
    padding: 10,
    borderRadius: 4,
    marginLeft: 10,
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    padding: 10,
    borderRadius: 4,
    marginLeft: 10,
  },
  actionText: {
    color: '#fff',
  },
});
