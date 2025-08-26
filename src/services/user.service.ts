interface User {
  id: number;
  name: string;
  email?: string;
  createdAt?: string;
}

// Mock user data
const users: User[] = [
  { id: 1, name: 'Shahalam', email: 'shahalam@example.com' },
  { id: 2, name: 'Sharif', email: 'sharif@example.com' },
  { id: 3, name: 'John Doe', email: 'john@example.com' },
];

export const findAllUsers = async (): Promise<User[]> => {
  // Simulate async operation using Promise with immediate resolution
  return Promise.resolve(users);
};

export const findUserById = async (id: number): Promise<User | null> => {
  // Simulate async operation using Promise with immediate resolution
  return Promise.resolve(users.find((u) => u.id === id) || null);
};

export const createUser = async (userData: Omit<User, 'id'>): Promise<User> => {
  // Simulate async operation using Promise with immediate resolution
  return Promise.resolve({
    ...userData,
    id: Math.floor(Math.random() * 1000) + 100,
    createdAt: new Date().toISOString(),
  });
};
