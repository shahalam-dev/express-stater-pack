// TypeScript declaration augmentation for Express
declare global {
  namespace Express {
    interface Request {
      requestId: string;
      startTime: number;
    }
  }
}

// This ensures the file is treated as a module
export {};
