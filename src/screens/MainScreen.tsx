import React from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChoreItem } from '../components/ChoreItem';
import { AddChoreForm } from '../components/AddChoreForm';
import { useChores } from '../hooks/useChores';
import { exportData } from '../services/backup';

export const MainScreen: React.FC = () => {
  const {
    chores,
    handleAdd,
    handleUpdate,
    handleDelete,
    handleRecord,
    handleImport,
  } = useChores();

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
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
