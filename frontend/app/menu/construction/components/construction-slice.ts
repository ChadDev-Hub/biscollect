
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { ConstructionType } from "@/types/construction";
import { getDB } from "../../../../lib/db";
import {
  deleteAllConstructionTask,
} from "../project/components/constructionTaskSlice";
import { DeleteRecordType } from "@/types/delete";
import { deleteAllManPowerStatus } from "../personels/components/personelSlice";
import { deleteAllVehicleReport } from "../vehicle/components/vehicleSlice";
import { syncConstruction } from "@/lib/actions/construction";


export const fetchConstruction = createAsyncThunk<ConstructionType[], void>(
  "construction/fetchConstruction",
  async () => {
    const db = await getDB();
    const store = db
      .transaction("constructions", "readonly")
      .objectStore("constructions");
    const result = await store.getAll();
    const reverse = result.reverse();
    return reverse;
  },
);

export const addConstructionActivity = createAsyncThunk<
  ConstructionType,
  ConstructionType
>(
  "construction/addConstructionActivity",
  async (data: ConstructionType, { rejectWithValue }) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("constructions", "readwrite");
      const store = transaction.objectStore("constructions");
      await store.add(data);
      const index = store.index("uuid");
      const result: ConstructionType = await index.get(data.uuid);
      await transaction.done;
      return result;
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);

export const deleteConstructionActivity = createAsyncThunk<
  DeleteRecordType,
  DeleteRecordType
>(
  "construction/deleteConstructionActivity",
  async (data: DeleteRecordType, { rejectWithValue, dispatch }) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("constructions", "readwrite");
      const store = transaction.objectStore("constructions");
      const index = store.index("uuid");
      const result: ConstructionType = await index.get(data.uuid);

      if (result.uuid && result.id) {
        store.delete(result.id);
      }
      await transaction.done;
      if (result.uuid) dispatch(deleteAllConstructionTask(result.uuid));
      dispatch(deleteAllManPowerStatus(result.uuid));
      dispatch(deleteAllVehicleReport(result.uuid));
      return data;
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);

export const syncConstructionActivity = createAsyncThunk<void, string>(
  "construction/sync",
  async (uuid, { rejectWithValue, dispatch }) => {
    try {
        const db = await getDB()
        const getTransaction = db.transaction("constructions", "readonly")
        const store = getTransaction.objectStore("constructions");
        const index = store.index("uuid")
        const result:ConstructionType = await index.get(uuid)
        await getTransaction.done
        if(result){
          const formData = new FormData();
          for (const [key, value] of Object.entries(result)) {
            formData.append(key, String(value));
          }
          const response = await syncConstruction(formData);
          const upDateTransaction = db.transaction("constructions", "readwrite");
          const constructionStore = upDateTransaction.objectStore("constructions");
          const newData: ConstructionType = {
            ...result,
            datetime_synced: response.datetime_synced,
            is_synced: response.is_synced,
            uuid: response.uuid,
          };
          await constructionStore.put(newData);
          dispatch(syncUpdate(newData))
        }
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);

type ConstructionState = {
  data: ConstructionType[];
  loading: boolean;
  error: string | null;
  syncComplete: number;
};


const initialState: ConstructionState = {
  data: [],
  loading: false,
  error: null,
  syncComplete: 0,
};

export const constructionSlice = createSlice({
  name: "construction",
  initialState,
  reducers: {
    resetCompleted: (state) => {
      state.syncComplete = 0;
    },
    syncUpdate: (state, action: PayloadAction<ConstructionType>) => {
      const item = state.data.find((item) => item.uuid === action.payload.uuid);
      if (item) {
        Object.assign(item, action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(
        fetchConstruction.fulfilled,
        (state, action: PayloadAction<ConstructionType[]>) => {
          state.data = action.payload;
        },
      )
      .addCase(fetchConstruction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchConstruction.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching construction";
      })
      .addCase(addConstructionActivity.fulfilled, (state, action) => {
        state.loading = false;
        state.data = [action.payload, ...state.data];
        state.error = null;
      })
      .addCase(addConstructionActivity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addConstructionActivity.rejected, (state, error) => {
        state.loading = false;
        if (error) state.error = "Error adding construction activity";
      });
    // DELETE CONSTRUCTIONS DATA
    builder
      .addCase(deleteConstructionActivity.fulfilled, (state, action) => {
        state.data = state.data.filter(
          (item) => item.uuid !== action.payload.uuid,
        );
      })
      .addCase(deleteConstructionActivity.rejected, (state, action) => {
        state.error =
          action.error.message ?? "Error Deleting Construction Activity";
      });
    builder
      .addCase(syncConstructionActivity.fulfilled, (state) => {
        state.syncComplete ++
      });
  },
});

export const { resetCompleted, syncUpdate } = constructionSlice.actions;
export default constructionSlice.reducer;
