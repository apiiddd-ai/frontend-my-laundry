// src/api/queryClient.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 60 * 24, // Simpan cache selama 24 jam
      staleTime: 1000 * 30, // Dianggap segar selama 30 detik
      retry: (failureCount, error: any) => {
        // Jangan retry untuk error validasi/otorisasi (401, 403, 404, 422)
        if (error?.status && [401, 403, 404, 422].includes(error.status)) {
          return false;
        }
        return failureCount < 3; // Maksimal 3 kali retry
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000), // Exponential backoff
    },
    mutations: {
      retry: false, // Jangan auto-retry POST/PATCH agar tidak terjadi duplikasi pesanan
    },
  },
});

export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "MYLAUNDRY_REACT_QUERY_OFFLINE_CACHE",
});
