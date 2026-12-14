import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { ChangeMeterType } from "@/types/change-meter";
import type { PayloadAction } from "@reduxjs/toolkit";
import { getDB } from "@/lib/db";
import { DeleteRecordType } from "@/types/delete";
import { isAxiosError } from "axios";
import { SyncChangeMeter } from "@/lib/actions/change-meter-action";


// ASYNC THUNKS
export const fetchChangeMeters = createAsyncThunk<ChangeMeterType[], void>(
  "changeMeter/fetchChangeMeters",
  async () => {
    const db = await getDB();
    const store = db
      .transaction("change_meters", "readonly")
      .objectStore("change_meters");
    const result = await store.getAll();
    const reverse = result.reverse();
    const filtered = reverse.filter(
      (entry: ChangeMeterType) => !entry.is_deleted,
    );
    return filtered;
  },
);

export const addChangeMeter = createAsyncThunk<
  ChangeMeterType,
  ChangeMeterType,
  { rejectValue: string }
>("changeMeter/addChangeMeter", async (data, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("change_meters", "readwrite");
    const store = transaction.objectStore("change_meters");
    await store.add(data);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    return rejectWithValue("Error adding change meter");
  }
});

export const fetchChangeMeterDetail = createAsyncThunk<
  ChangeMeterType,
  string,
  { rejectValue: string }
>(
  "changeMeter/fetchChangeMeterDetail",

  async (uuid: string) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("change_meters", "readonly");
      const store = transaction.objectStore("change_meters");
      const index = store.index("uuid");
      const result = await index.get(uuid);
      return result;
    } catch (error) {
      console.error(error);
      throw new Error("Error fetching change meter detail");
    }
  },
);

export const updateChangeMeterDetail = createAsyncThunk<
  ChangeMeterType,
  ChangeMeterType,
  { rejectValue: string }
>("changeMeter/updateChangeMeterDetail", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("change_meters", "readwrite");
    const store = transaction.objectStore("change_meters");
    await store.put(data);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error updating change meter detail");
  }
});

// DELETE CHANGE METER
export const deleteChangeMeter = createAsyncThunk<
  DeleteRecordType,
  DeleteRecordType,
  { rejectValue: string }
>("changeMeter/deleteChangeMeter", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("change_meters", "readwrite");
    const store = transaction.objectStore("change_meters");
    const index = store.index("uuid");
    const result = await index.get(data.uuid);
    result.is_deleted = true;
    result.datetime_deleted = data.datetime_deleted;
    await store.put(result);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error deleting change meter");
  }
});

// SYNC CHANGE METER
export const syncChangeMeter = createAsyncThunk<void, void>(
  "changeMeter/sync",
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const db = await getDB();
      const getTransaction = db.transaction("change_meters");
      const getStore = getTransaction.objectStore("change_meters");
      const result: ChangeMeterType[] = await getStore.getAll();
      const filteredResult = result.filter((item)=>!item.is_synced)
      await getTransaction.done;
      dispatch(setInitialSynced(filteredResult.length))
      for (const res of filteredResult) {
        try {
          const formData = new FormData();
          for (const [key, value] of Object.entries(res)) {
            if (value === undefined || value === null) continue;

            if (value instanceof File) {
              formData.append(key, value);
            } else {
              formData.append(key, String(value));
            }
          }
          const response = await SyncChangeMeter(formData);
          const newData = {
            ...res,
            ...response
          }
          const updateTransaction = db.transaction("change_meters","readwrite")
          const updateStore = updateTransaction.objectStore("change_meters");
          await updateStore.put(newData)
          await updateTransaction.done

          dispatch(setSyncedResponse(newData));
          dispatch(setSyncedCompleted())
        } catch (error) {
          if(isAxiosError(error)){
            dispatch(setSyncedError(error.response?.data.detail))
          }else{
            dispatch(setSyncedError(String(error)))
          }
          continue
        }
      }
    } catch (error) {
      if (isAxiosError(error)) {
        return rejectWithValue(error.response?.data.detail);
      } else {
        return rejectWithValue(error);
      }
    }
  },
);
// INTERFACES
type ChangeMeterState = {
  data: ChangeMeterType[];
  loading: boolean;
  error: string;
  syncedLoading?: boolean;
  syncedTotal:number;
  syncedProgress?:number;
  syncedCompleted:number;
  syncedError?: string;

};

const initialState: ChangeMeterState = {
  data: [],
  loading: false,
  error: "",
  syncedLoading: false,
  syncedTotal: 0,
  syncedProgress: 0,
  syncedCompleted:0,
  syncedError: undefined,
};

// SLICE
export const ChangeMeterSlice = createSlice({
  name: "changeMeter",
  initialState,
  reducers: {
    // FILTER
    filterChangeMeter: (state, action) => {
      state.loading = true;
      state.data = action.payload;
      state.loading = false;
    },
    // SET INITIAL SYNCED
    setInitialSynced: (state, action:PayloadAction<number>)=>{
      state.syncedLoading = true;
      state.syncedCompleted = 0;
      state.syncedProgress= 0;
      state.syncedTotal = action.payload
    },
    // SET COMPLETED
    setSyncedResponse: (state, action:PayloadAction<ChangeMeterType>)=>{
      const item = state.data.find((item)=>item.uuid === action.payload.uuid);
      if(item){
        Object.assign(item, action.payload)
      }
    },
    // SET ERROR
    setSyncedCompleted: (state)=>{
      state.syncedCompleted++
      state.syncedProgress = Math.round((state.syncedCompleted / state.syncedTotal ) * 100)
    },
    // SET ERROR
    setSyncedError: (state, action:PayloadAction<string>) => {
      state.syncedError = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      //   FETCH ALL CHANGE METER
      .addCase(
        fetchChangeMeters.fulfilled,
        (state, action: PayloadAction<ChangeMeterType[]>) => {
          state.data = action.payload;
          state.loading = false;
        },
      )
      .addCase(fetchChangeMeters.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchChangeMeters.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching change meters";
      })
      //   ADD NEW CHANGE METER
      .addCase(
        addChangeMeter.fulfilled,
        (state, action: PayloadAction<ChangeMeterType>) => {
          const maxId = Math.max(...state.data.map((item) => item.id || 0), 0);
          action.payload.id = maxId + 1;
          state.data = [action.payload, ...state.data];
          state.loading = false;
        },
      )
      .addCase(addChangeMeter.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(addChangeMeter.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "";
      })
      //   FETCH THE CHANGE METER DETAIL
      .addCase(fetchChangeMeterDetail.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchChangeMeterDetail.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchChangeMeterDetail.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching change meter detail";
      })
      //   UPDATE THE CHANGE METER DETAIL
      .addCase(
        updateChangeMeterDetail.fulfilled,
        (state, action: PayloadAction<ChangeMeterType>) => {
          state.data = state.data.map((item) => {
            if (item.id === action.payload.id) {
              return action.payload;
            }
            return item;
          });
          state.loading = false;
        },
      )
      .addCase(updateChangeMeterDetail.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(updateChangeMeterDetail.rejected, (state) => {
        state.loading = false;
        state.error = "Error updating change meter detail";
      })
      //   DELETE THE CHANGE METER
      .addCase(
        deleteChangeMeter.fulfilled,
        (state, action: PayloadAction<DeleteRecordType>) => {
          state.data = state.data.filter(
            (item) => item.uuid !== action.payload.uuid,
          );
          state.loading = false;
        },
      )
      .addCase(deleteChangeMeter.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(deleteChangeMeter.rejected, (state) => {
        state.loading = false;
        state.error = "Error deleting change meter";
      });
      builder
        .addCase(syncChangeMeter.fulfilled,(state)=>{
          state.syncedLoading = false;
          state.syncedCompleted = 0;
          state.syncedProgress = 0;
          state.syncedTotal = 0
          state.syncedError = undefined
        })
  },
});
export const { filterChangeMeter, setSyncedError, setSyncedCompleted, setSyncedResponse,setInitialSynced } = ChangeMeterSlice.actions;
export default ChangeMeterSlice.reducer;
