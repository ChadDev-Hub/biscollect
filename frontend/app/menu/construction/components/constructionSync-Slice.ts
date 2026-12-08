import { syncManPowerStatus, resetCompleted as resetManPowerStatusCompleted} from './../personels/components/personelSlice';
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type {
  ConstructionType,
  LineConstructionType,
  ManPowerStatus,
  VehicleReport,
} from "@/types/construction";
import { getDB } from "@/lib/db";
import type { SyncProgress } from "@/types/sync-result";
import { RootState } from "@/app/store";
import { TransformerInstallation } from "@/types/transformer";
import { syncConstructionActivity, resetCompleted as resetActivityCompleted } from './construction-slice';
import { syncLineTask, syncTransformerTask } from '../project/components/constructionTaskSlice';
import {resetCompleted as resetTaskCompleted} from "../project/components/constructionTaskSlice"

export const syncAllConstruction = createAsyncThunk<void, void>(
  "constructionSync/all",
  async (_, { getState, dispatch, rejectWithValue }) => {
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
      // RESULTS ========================================
      const result: ConstructionType[] = await constructionStore.getAll();
      const lineResult: LineConstructionType[] = await lineStore.getAll();
      const transformerResult: TransformerInstallation[] =
        await transformerStore.getAll();
      const manpowerResult: ManPowerStatus[] = await manpowerStore.getAll();
      const vehicleReport: VehicleReport[] = await vehicleStore.getAll();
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
      const total =
        filteredActivity.length +
        filteredLineResult.length +
        filteredTransformerResult.length +
        filteredManpowerResult.length +
        filteredvehicleReport.length;
      
      
    //   DISPATCH INITIAL PROGRESS
      dispatch(
        setInitialProgress({
        syncedLoading: true,
          syncedTotal: total,
          syncedComplete: 0,
          syncedProgress: 0,
        }),
      );
    //   DISPATCH INITIAL PROGRESS    

    //   ITERATE EACH CONSTRUCTION CONSTRUCTION AND DISPATCH ITS ACTIVITY AND OTHER DEPENDENCY TO SYNC
      for(const constuction of result){
        if(!constuction.is_synced){
            await dispatch(syncConstructionActivity(constuction.uuid)).unwrap();
            const updatedState  = getState() as RootState
            const completed = updatedState.construction.syncComplete
            dispatch(setCompleted(completed))
        }
      }
    // ITERRATE EACH LINECONSTRUCTION TASK AND DISPATCH TO SYNC
    for(const lineTask of filteredLineResult){
        try {
            await dispatch(syncLineTask(lineTask.uuid)).unwrap();
            const lineTaskState = getState() as RootState
            const completed = lineTaskState.constructionTask.syncCompleted
            dispatch(setCompleted(completed))
            await new Promise(resolve => setTimeout(resolve, 3000))
        } catch (error) {
            dispatch(setError(String(error)))
            continue
        }
    }

    // ITERATE EACH TRANSFORMER CONSTRUCTION TASK AND DISPATCH TO SYNC
    for ( const transformerTask of filteredTransformerResult){
      try {
        await dispatch(syncTransformerTask(transformerTask.uuid))
        const updatedState = getState() as RootState
        const completed = updatedState.constructionTask.syncCompleted
        dispatch(setCompleted(completed))
        await new Promise(resolve => setTimeout(resolve, 3000))
      } catch (error) {
        dispatch(setError(String(error)))
        continue
      }
    }
    // ITERRATE MANPOWER STATAUS AND DISPATCH TO SYNC
    for (const manPower of filteredManpowerResult){
      try{
        await dispatch(syncManPowerStatus(manPower.uuid))
        const updatedState = getState() as RootState
        const completed = updatedState.manPower.syncCompleted
        dispatch(setCompleted(completed))
        await new Promise(resolve => setTimeout(resolve, 3000))
      }catch(error){
        dispatch(setError(String(error)))
        continue
      }
    }

    // RESET ALL COMPLETED STATE
    dispatch(resetActivityCompleted());
    dispatch(resetTaskCompleted());
    dispatch(resetManPowerStatusCompleted())
    } catch (error) {
        throw rejectWithValue(String(error))
    }
  },
);
const initialState: SyncProgress = {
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
    setCompleted: (state, action:PayloadAction<number>) => {
        state.syncedComplete += action.payload
        state.syncedProgress = Math.round((state.syncedComplete / state.syncedTotal) * 100)

    },
    setError: (state, action:PayloadAction<string>) => {
      state.syncedError = action.payload

    }
  },
  extraReducers: (builder) => {
    // SYNC CONSTRUCTIONS
    builder.addCase(syncAllConstruction.fulfilled, (state)=>{
        state.syncedLoading = false;
        state.syncedComplete = 0;
        state.syncedProgress = 0;
        state.syncedTotal= 0
        state.syncedError = undefined
    })

  },
});


export const {setInitialProgress, setCompleted, setError} = syncConstructionSlice.actions
export default syncConstructionSlice.reducer