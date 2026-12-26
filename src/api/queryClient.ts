import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient } from "@tanstack/react-query";
import axios from "axios";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      gcTime: 1000 * 60 * 60 * 24, // Simpan cache 24 jam
      staleTime: 1000 * 30, // Data dianggap fresh selama 30 detik
      retry: (failureCount, error) => {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          // Jangan retry untuk error otorisasi/validasi (4xx)
          if (status && status >= 400 && status < 500) {
            return false;
          }
        }
        return failureCount < 3; // Maksimal 3 kali retry
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 4000), // Exponential backoff: 1s, 2s, 4s
    },
    mutations: {
      retry: false, // Mutasi POST/PUT/PATCH tidak di-retry otomatis agar tidak duplikat order
    },
  },
});

export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: "MYLAUNDRY_REACT_QUERY_CACHE",
});
