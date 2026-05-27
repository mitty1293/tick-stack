import { useState, useCallback, useEffect } from 'react';
import { getChoresWithLastLog, addChore, updateChore, deleteChore, addChoreLog, ChoreWithLastLog } from '../db/queries';
import { importData } from '../services/backup';

export const useChores = () => {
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

  return {
    chores,
    handleAdd,
    handleUpdate,
    handleDelete,
    handleRecord,
    handleImport,
  };
};
