import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, SafeAreaView, Text, TouchableOpacity, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { ChoreItem } from '../components/ChoreItem';
import { AddChoreForm } from '../components/AddChoreForm';
import { getChoresWithLastLog, addChore, updateChore, deleteChore, addChoreLog, ChoreWithLastLog } from '../db/queries';
import { exportData, importData } from '../services/backup';

export const MainScreen: React.FC = () => {
  const [chores, setChores] = useState<ChoreWithLastLog[]>([]);

  const loadData = useCallback(async () => {
    try {
      const data = await getChoresWithLastLog();
      setChores(data);
    } catch (error) {
      console.error('Failed to load chores:', error);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdd = async (name: string, interval: number) => {
    await addChore(name, interval);
    await loadData();
  };

  const handleUpdate = async (id: number, name: string, interval: number) => {
    await updateChore(id, name, interval);
    await loadData();
  };

  const handleDelete = async (id: number) => {
    await deleteChore(id);
    await loadData();
  };

  const handleRecord = async (id: number) => {
    await addChoreLog(id);
    await loadData();
  };

  const handleImport = async () => {
    await importData();
    await loadData();
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }]}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.title}>TickStack</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity onPress={exportData} style={styles.backupButton}>
              <Text style={styles.backupButtonText}>退避</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleImport} style={styles.backupButton}>
              <Text style={styles.backupButtonText}>復元</Text>
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={chores}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <ChoreItem
              chore={item}
              onRecord={handleRecord}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>家事が登録されていません</Text>}
        />

        <AddChoreForm onAdd={handleAdd} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  headerButtons: {
    flexDirection: 'row',
  },
  backupButton: {
    padding: 8,
    marginLeft: 10,
    backgroundColor: '#ecf0f1',
    borderRadius: 6,
  },
  backupButtonText: {
    color: '#34495e',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    color: '#7f8c8d',
  },
});
