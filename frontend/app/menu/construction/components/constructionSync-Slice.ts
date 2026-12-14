import { syncOtherTask } from "./../project/(task)/other-task/compoents/otherTaskAsyncThunk";
import {
  syncManPowerStatus,
  resetCompleted as resetManPowerStatusCompleted,
} from "./../personels/components/personelSlice";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { getDB } from "@/lib/db";
import type { SyncProgress } from "@/types/sync-result";
import {
  syncConstructionActivity,
  resetCompleted as resetActivityCompleted,
} from "./construction-slice";
import {
  syncLineTask,
  syncTransformerTask,
} from "../project/components/constructionTaskSlice";
import { resetCompleted as resetTaskCompleted } from "../project/components/constructionTaskSlice";
import { Alert } from '@/types/alert';
import {
  syncAllVehicleReport,
  resetCompleted,
} from "../vehicle/components/vehicleSlice";
import { LineConstructionType, ManPowerStatus } from "@/types/construction";
import { TransformerInstallation } from "@/types/transformer";
export const syncAllConstruction = createAsyncThunk<void, void>(
  "constructionSync/all",
  async (_, { dispatch, rejectWithValue }) => {
    try {
      // GET CONSTRUCTION ACTIVITY ==================================
      const db = await getDB();
      const transaction = db.transaction(
        [
          "constructions",
          "line_constructions",
          "transformer_constructions",
          "manpower_status",
          "vehicle_report",
          "other_task",
        ],
        "readwrite",
      );
      const constructionStore = transaction.objectStore("constructions");
      const lineStore = transaction.objectStore("line_constructions");
      const transformerStore = transaction.objectStore(
        "transformer_constructions",
      );
      const manpowerStore = transaction.objectStore("manpower_status");
      const vehicleStore = transaction.objectStore("vehicle_report");
      const otherTaskStore = transaction.objectStore("other_task");

      // RESULTS ========================================
      // const result: ConstructionType[] = await constructionStore.getAll();
      // const lineResult: LineConstructionType[] = await lineStore.getAll();
      // const transformerResult: TransformerInstallation[] =
      //   await transformerStore.getAll();
      // const manpowerResult: ManPowerStatus[] = await manpowerStore.getAll();
      // const vehicleReport: VehicleReport[] = await vehicleStore.getAll();
      // const otherTask:OtherTaskType[] = await otherTaskStore.getAll();

      const [
        result,
        lineResult,
        transformerResult,
        manpowerResult,
        vehicleReport,
        otherTaskResult,
      ] = await Promise.all([
        constructionStore.getAll(),
        lineStore.getAll(),
        transformerStore.getAll(),
        manpowerStore.getAll(),
        vehicleStore.getAll(),
        otherTaskStore.getAll(),
      ]);
      await transaction.done;
      // RESULTS ========================================

      // COMPUTE PROGRESS INITIAL VALUE===========================================
      const filteredActivity = result.filter((item) => !item.is_synced);
      const filteredLineResult = lineResult.filter((item) => !item.is_synced);
      const filteredTransformerResult = transformerResult.filter(
        (item) => !item.is_synced,
      );
      const filteredManpowerResult = manpowerResult.filter(
        (item) => !item.is_synced,
      );
      const filteredvehicleReport = vehicleReport.filter(
        (item) => !item.is_synced,
      );
      const filteredOtherTask = otherTaskResult.filter(
        (item) => !item.is_synced,
      );
      const total =
        filteredActivity.length +
        filteredLineResult.length +
        filteredTransformerResult.length +
        filteredManpowerResult.length +
        filteredvehicleReport.length +
        filteredOtherTask.length;

      //   DISPATCH INITIAL PROGRESS
      dispatch(
        setInitialProgress({
          syncedName: undefined,
          syncedLoading: true,
          syncedTotal: total,
          syncedComplete: 0,
          syncedProgress: 0,
        }),
      );
      //   DISPATCH INITIAL PROGRESS

      //   ITERATE EACH CONSTRUCTION CONSTRUCTION AND DISPATCH ITS ACTIVITY AND OTHER DEPENDENCY TO SYNC
      dispatch(setSyncedName("Construction Activity"));
      for (const constuction of result) {
        if (!constuction.is_synced) {
          await dispatch(syncConstructionActivity(constuction.uuid)).unwrap();
          dispatch(setCompleted());
        }
      }

      // ITERRATE EACH LINECONSTRUCTION TASK AND DISPATCH TO SYNC
      dispatch(setSyncedName("Line Task"));
      for (const lineTask of filteredLineResult as LineConstructionType[]) {
        try {
          await dispatch(syncLineTask(lineTask.uuid)).unwrap();
          dispatch(setCompleted());
        } catch (error) {
          dispatch(setError({
            id: lineTask.uuid,
            alertType: "error",
            message: {
              id: lineTask.description,
              text: "Line Task",
              responseMessage: String(error)
            }
          }));
          dispatch(setCompleted())
          continue;
        }
      }
      // ITERRATE EACH
      dispatch(setSyncedName("Transformer Task"));
      // ITERATE EACH TRANSFORMER CONSTRUCTION TASK AND DISPATCH TO SYNC
      for (const transformerTask of filteredTransformerResult as TransformerInstallation[]) {
        try {
          await dispatch(syncTransformerTask(transformerTask.uuid)).unwrap();
          dispatch(setCompleted());
        } catch (error) {
          dispatch(setError({
            id: transformerTask.uuid,
            alertType: "error",
            message: {
              id: transformerTask.use_type,
              text: "Transformer Task",
              responseMessage: String(error)
            }
          }));
          dispatch(setCompleted())
          continue;
        }
      }
      // ITERRATE MANPOWER STATAUS AND DISPATCH TO SYNC
      dispatch(setSyncedName("Manpower Status"));
      for (const manPower of filteredManpowerResult as ManPowerStatus[]) {
        try {
          await dispatch(syncManPowerStatus(manPower.uuid)).unwrap();
          dispatch(setCompleted());
        } catch (error) {
          console.log("error", error)
          dispatch(setError(
            {
            id: manPower.uuid,
            alertType: "error",
            message: {
              id: manPower.assigned_personnel,
              text: "Manpower Status",
              responseMessage: String(error)
            }
          }
          ));
          dispatch(setCompleted())
          continue;
        }
      }

      // ITERATE OVER VEHICLE REPORT RESULT AND DISPATCH TO SYNC
      dispatch(setSyncedName("Vehicle Report"));
      for (const vehicleReport of filteredvehicleReport) {
        try {
          await dispatch(syncAllVehicleReport(vehicleReport.uuid)).unwrap();
          dispatch(setCompleted());
        } catch (error) {
          dispatch(setError({
            id: vehicleReport.uuid,
            alertType: "error",
            message: {
              id: vehicleReport.description,
              text: "Vehicle Report",
              responseMessage: String(error)
            }
          }));
          dispatch(setCompleted())
          continue;
        }
      }

      // ITERATE OVER OTHER TASK RESULT AND DISPATCH TO SYNC
      dispatch(setSyncedName("Other Task"));
      for (const otherTaskReport of filteredOtherTask) {
        try {
          await dispatch(syncOtherTask(otherTaskReport.uuid)).unwrap();
          dispatch(setCompleted());
        } catch (error) {
          dispatch(setError({
            id: otherTaskReport.uuid,
            alertType: "error",
            message: {
              id: otherTaskReport.description,
              text: "Other Task",
              responseMessage: String(error)
            }
          }));
          dispatch(setCompleted())
          continue;
        }
      }

      // RESET ALL COMPLETED STATE

      dispatch(resetActivityCompleted());
      dispatch(resetTaskCompleted());
      dispatch(resetManPowerStatusCompleted());
      dispatch(resetCompleted());
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);
const initialState: SyncProgress = {
  syncedName: undefined,
  syncedError: undefined,
  syncedLoading: false,
  syncedTotal: 0,
  syncedComplete: 0,
  syncedProgress: 0,
};

const syncConstructionSlice = createSlice({
  name: "syncConstructionSlice",
  initialState,
  reducers: {
    setInitialProgress: (state, action: PayloadAction<SyncProgress>) => {
      state.syncedLoading = action.payload.syncedLoading;
      state.syncedComplete = action.payload.syncedComplete;
      state.syncedProgress = action.payload.syncedProgress;
      state.syncedTotal = action.payload.syncedTotal;
    },
    setSyncedName: (state, action: PayloadAction<string>) => {
      state.syncedName = action.payload;
    },
    setCompleted: (state) => {
      state.syncedComplete++;
      state.syncedProgress = Math.round(
        (state.syncedComplete / state.syncedTotal) * 100,
      );
    },
    setError: (state, action: PayloadAction<Alert>) => {
      state.syncedError = action.payload;
    },
  },
  extraReducers: (builder) => {
    // SYNC CONSTRUCTIONS
    builder.addCase(syncAllConstruction.fulfilled, (state) => {
      state.syncedLoading = false;
      state.syncedComplete = 0;
      state.syncedProgress = 0;
      state.syncedTotal = 0;
      state.syncedError = undefined;
    });
  },
});

export const { setInitialProgress, setCompleted, setError, setSyncedName } =
  syncConstructionSlice.actions;
export default syncConstructionSlice.reducer;
