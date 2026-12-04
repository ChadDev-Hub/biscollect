import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { ConstructionType } from "@/types/construction";
import { getDB } from "../../../../lib/db";
import { deleteAllConstructionTask } from "../project/components/constructionTaskSlice";
import { DeleteRecordType } from "@/types/delete";
import { deleteAllManPowerStatus } from "../personels/components/personelSlice";
import { deleteAllVehicleReport } from "../vehicle/components/vehicleSlice";
import {
  SyncConstructionRecord,
  LineConstructionType,
  VehicleReport,
  ManPowerStatus
} from "@/types/construction";
import { TransformerInstallation } from "@/types/transformer";
import { syncConstruction } from '../../../../lib/actions/construction';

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

export const syncConstructionActivity = createAsyncThunk<void, void>(
  "construction/sync",
  async (_, { rejectWithValue }) => {
    try {
      const db = await getDB();
      const transaction = db.transaction(
        ["constructions", "line_constructions", "transformer_constructions", "vehicle_report", "manpower_status"],
        "readwrite",
      );
      const constructionStore = transaction.objectStore("constructions");
      const LineStore = transaction.objectStore("line_constructions");
      const TransformerStore = transaction.objectStore(
        "transformer_constructions",
      );
      const vehicleRerportStore = transaction.objectStore("vehicle_report");
      const manpowerStore = transaction.objectStore("manpower_status");
      const [construction, line, transformer, vehicle, manpower] = await Promise.all([
        constructionStore.getAll(),
        LineStore.getAll(),
        TransformerStore.getAll(),
        vehicleRerportStore.getAll(),
        manpowerStore.getAll(),
      ]);
      const formData = new FormData()

      for (const [key, value ]of Object.entries(construction)){
          console.log(key)
      }
      // const data: SyncConstructionRecord<ConstructionType>[] = construction.map(
      //   (item: ConstructionType) => ({
      //     ...item,
      //     lines: line.filter(
      //       (activity: LineConstructionType) => activity.cuuid === item.uuid && !activity.is_synced,
      //     ),
      //     transformers: transformer.filter(
      //       (activity: TransformerInstallation) => activity.cuuid === item.uuid && !activity.is_synced,
      //     ),
      //     vehicle_report: vehicle.filter(
      //       (activity: VehicleReport) => activity.cuuid === item.uuid && !activity.is_synced,
      //       ),
      //     manpower_status: manpower.filter(
      //       (activity: ManPowerStatus) => activity.cuuid === item.uuid && !activity.is_synced,
      //       ),
      //   }),
      // );
      
     // const formData = new FormData();
      console.log([...formData.entries()])
      
      const response = await syncConstruction(formData)
      
      await transaction.done;
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);

type ConstructionState = {
  data: ConstructionType[];
  syncLoading: boolean;
  loading: boolean;
  error: string | null;
};

const initialState: ConstructionState = {
  data: [],
  syncLoading: false,
  loading: false,
  error: null,
};

export const constructionSlice = createSlice({
  name: "construction",
  initialState,
  reducers: {},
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
  },
});

export const {} = constructionSlice.actions;
export default constructionSlice.reducer;
