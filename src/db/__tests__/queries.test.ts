import { getDb } from '../database';
import { addChore, getChores } from '../queries';

jest.mock('../database', () => ({
  getDb: jest.fn(),
}));

describe('Database Queries', () => {
  let mockDb: any;

  beforeEach(() => {
    mockDb = {
      runAsync: jest.fn(),
      getAllAsync: jest.fn(),
      execAsync: jest.fn(),
    };
    (getDb as jest.Mock).mockResolvedValue(mockDb);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('addChore inserts a chore and returns id', async () => {
    mockDb.runAsync.mockResolvedValue({ lastInsertRowId: 1 });
    
    const id = await addChore('シーツ洗濯', 7);
    
    expect(mockDb.runAsync).toHaveBeenCalledWith(
      'INSERT INTO chores (name, target_interval_days) VALUES (?, ?)',
      'シーツ洗濯',
      7
    );
    expect(id).toBe(1);
  });

  it('getChores returns a list of chores', async () => {
    const mockChores = [{ id: 1, name: '掃除', target_interval_days: 3 }];
    mockDb.getAllAsync.mockResolvedValue(mockChores);
    
    const chores = await getChores();
    
    expect(mockDb.getAllAsync).toHaveBeenCalledWith('SELECT * FROM chores ORDER BY id ASC');
    expect(chores).toEqual(mockChores);
  });
});
