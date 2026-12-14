import { Alert } from "@/types/alert";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { getDB } from "@/lib/db";
import { NewConnectionType } from "@/types/new-connection";
import { DeleteRecordType } from "@/types/delete";
import { SyncNewConnection } from "@/lib/actions/new-connection-action";
import { isAxiosError } from "axios";

// ASYNC THUNKS ============================================================================================
// FETCH NEW CONNECTION
export const fetchNewConnection = createAsyncThunk<
  NewConnectionType[],
  void,
  { rejectValue: string }
>("newConnection/fetchNewConnection", async () => {
  const db = await getDB();
  const store = db
    .transaction("new_connections", "readonly")
    .objectStore("new_connections");
  const result = await store.getAll();
  const reverse = result.reverse();
  const filtered = reverse.filter(
    (entry: NewConnectionType) => !entry.is_deleted,
  );
  return filtered;
});
// FETCH CHANGE METER DETAILS
export const fetchNewConnectionDetails = createAsyncThunk<
  NewConnectionType,
  string,
  { rejectValue: string }
>("newConnection/fetchNewConnectionDetails", async (uuid) => {
  const db = await getDB();
  const store = db
    .transaction("new_connections", "readonly")
    .objectStore("new_connections");
  const index = store.index("uuid");
  const result = await index.get(uuid);
  return result;
});
// ADD NEW CONNECTION
export const addNewConnection = createAsyncThunk<
  NewConnectionType,
  NewConnectionType,
  { rejectValue: string }
>("newConnection/addNewConnection", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("new_connections", "readwrite");
    const store = transaction.objectStore("new_connections");
    await store.put(data);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error adding new connection");
  }
});
// DELETE NEW CONNECTION
export const deleteNewConnection = createAsyncThunk<
  DeleteRecordType,
  DeleteRecordType,
  { rejectValue: string }
>("newConnection/deleteNewConnection", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("new_connections", "readwrite");
    const store = transaction.objectStore("new_connections");
    const index = store.index("uuid");
    const result = await index.get(data.uuid);
    result.is_deleted = true;
    result.datetime_deleted = data.datetime_deleted;
    await store.put(result);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error deleting new connection");
  }
});
// EDIT NEW CONNECTION
export const editNewConnection = createAsyncThunk<
  NewConnectionType,
  NewConnectionType,
  { rejectValue: string }
>("newConnection/editNewConnection", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("new_connections", "readwrite");
    const store = transaction.objectStore("new_connections");
    await store.put(data);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error editing new connection");
  }
});

export const syncNewConnection = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>("newConnection/sync", async (_, { rejectWithValue, dispatch }) => {
  try {
    const db = await getDB();
    const getTransaction = db.transaction("new_connections", "readonly");
    const getStore = getTransaction.objectStore("new_connections");
    const getAll: NewConnectionType[] = await getStore.getAll();
    const filtered = getAll.filter((item) => !item.is_synced);
    await getTransaction.done;

    dispatch(setInitialSynced(filtered.length));
    for (const filter of filtered) {
      try {
        const formData = new FormData();
        for (const [key, value] of Object.entries(filter)) {
          if (value === undefined || value === null) continue;
          if (value instanceof File) {
            formData.append(key, value);
          } else {
            formData.append(key, String(value));
          }
        }
        const response = await SyncNewConnection(formData);
        const newData = {
          ...filter,
          ...response,
        };
        const updateTransaction = db.transaction(
          "new_connections",
          "readwrite",
        );
        const updateStore = updateTransaction.objectStore("new_connections");
        await updateStore.put(newData);
        await updateTransaction.done;
        dispatch(updateSynced(newData));
      } catch (error) {
        const er: Alert = {
          id: filter.uuid,
          alertType: "error",
          message: {
            id: filter.consumer_name,
            text: "New Connection",
            responseMessage: isAxiosError(error)
              ? error.response?.data.detail
              : "Failed to Synced",
          },
        };
        dispatch(setSyncError(er));
        continue;
      } finally {
        console.log("SETING COMPLETED");
        dispatch(setCompleted());
      }
    }
  } catch (error) {
    if (isAxiosError(error)) {
      return rejectWithValue(error.response?.data.detail);
    } else {
      return rejectWithValue(String(error));
    }
  }
});

// ASYNC THUNKS ============================================================================================

// INTERFACES ============================================================================================
type NewConnectionState = {
  data: NewConnectionType[];
  loading: boolean;
  syncedCompleted?: number;
  syncedTotal?: number;
  syncedLoading?: boolean;
  syncedProgress?: number;
  syncedError?: Alert;
  error: string;
};
const initialState: NewConnectionState = {
  data: [],
  loading: false,
  error: "",
  syncedCompleted: 0,
  syncedLoading: false,
  syncedProgress: 0,
  syncedTotal: 0,
  syncedError: undefined,
};
// INTERFACES ============================================================================================

const NewConnectionSlice = createSlice({
  name: "newConnection",
  initialState,
  reducers: {
    filterNewConnection: (state, action) => {
      state.loading = true;
      state.data = action.payload;
      state.loading = false;
    },
    setInitialSynced: (state, action: PayloadAction<number>) => {
      state.syncedLoading = true;
      state.syncedCompleted = 0;
      state.syncedError = undefined;
      state.syncedTotal = action.payload;
      state.syncedProgress = 0;
    },
    updateSynced: (state, action: PayloadAction<NewConnectionType>) => {
      const item = state.data.find((item) => item.uuid == action.payload.uuid);
      if (item) {
        Object.assign(item, action.payload);
      }
    },
    setCompleted: (state) => {
      state.syncedCompleted!++;
      state.syncedProgress = Math.round(
        (state.syncedCompleted! / state.syncedTotal!) * 100,
      );
    },
    setSyncError: (state, action: PayloadAction<Alert>) => {
      state.syncedError = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // FETCH NEW CONNECTION
      .addCase(
        fetchNewConnection.fulfilled,
        (state, action: PayloadAction<NewConnectionType[]>) => {
          state.data = action.payload;
          state.error = "";
          state.loading = false;
        },
      )
      .addCase(fetchNewConnection.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchNewConnection.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching new connection";
      })
      // ADD NEW CONNECTION
      .addCase(
        addNewConnection.fulfilled,
        (state, action: PayloadAction<NewConnectionType>) => {
          const maxId = Math.max(...state.data.map((item) => item.id || 0), 0);
          action.payload.id = maxId + 1;
          state.data = [action.payload, ...state.data];
          state.loading = false;
        },
      )
      .addCase(addNewConnection.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(addNewConnection.rejected, (state, error) => {
        state.loading = false;
        if (error) state.error = "Error adding new connection";
      })
      // DELETE NEW CONNECTION
      .addCase(
        deleteNewConnection.fulfilled,
        (state, action: PayloadAction<DeleteRecordType>) => {
          state.data = state.data.filter(
            (item) => item.uuid !== action.payload.uuid,
          );
          state.loading = false;
          state.error = "";
        },
      )
      .addCase(deleteNewConnection.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(deleteNewConnection.rejected, (state, error) => {
        state.loading = false;
        if (error) state.error = "Error deleting new connection";
      })
      // EDIT NEW CONNECTION
      .addCase(
        editNewConnection.fulfilled,
        (state, action: PayloadAction<NewConnectionType>) => {
          state.data = state.data.map((item) =>
            item.uuid === action.payload.uuid ? action.payload : item,
          );
          state.loading = false;
          state.error = "";
        },
      )
      .addCase(editNewConnection.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(editNewConnection.rejected, (state, error) => {
        state.loading = false;
        if (error) state.error = "Error editing new connection";
      })
      // CHANGE METER DETAILS
      .addCase(fetchNewConnectionDetails.fulfilled, (state) => {
        state.loading = false;
        state.error = "";
      })
      .addCase(fetchNewConnectionDetails.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchNewConnectionDetails.rejected, (state, error) => {
        state.loading = false;
        if (error) state.error = "Error changing meter details";
      });
    builder.addCase(syncNewConnection.fulfilled, (state) => {
      state.syncedLoading = false;
      state.syncedCompleted = 0;
      state.syncedProgress = 0;
      state.syncedTotal = 0;
      state.syncedError = undefined;
    });
  },
});

export const {
  filterNewConnection,
  updateSynced,
  setCompleted,
  setSyncError,
  setInitialSynced,
} = NewConnectionSlice.actions;
export default NewConnectionSlice.reducer;
