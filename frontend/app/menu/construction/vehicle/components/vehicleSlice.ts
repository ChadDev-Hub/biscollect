import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { VehicleReport } from "@/types/construction";
import { getDB } from "@/lib/db";
import {isAxiosError} from 'axios'
import { syncVehicleReport } from '@/lib/actions/construction';

// ASYNCTHUNKS

export const addVehicleReport = createAsyncThunk<VehicleReport, VehicleReport>(
  "vehicleReport/add",
  async (vehicleReport: VehicleReport) => {
    const db = await getDB();
    const transaction = db.transaction("vehicle_report", "readwrite");
    const store = transaction.objectStore("vehicle_report");
    await store.add(vehicleReport);
    const index = store.index("uuid")
    const data = await index.get(vehicleReport.uuid)
    await transaction.done
    return data;
  },
);

export const editVehicleReport = createAsyncThunk<VehicleReport, VehicleReport>(
  "vehicleReport/edit",
  async (vehicleReport: VehicleReport) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("vehicle_report", "readwrite");
      const store = transaction.objectStore("vehicle_report");
      await store.put(vehicleReport);
      await transaction.done
      return vehicleReport;
    } catch (error) {
      throw new Error(String(error));
    }
  },
);

export const fetchVehicleReport = createAsyncThunk<VehicleReport[], string>(
  "vehicleReport/fetch",
  async (cuuid: string) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("vehicle_report", "readonly");
      const store = transaction.objectStore("vehicle_report");
      const index = store.index("cuuid");
      const data = await index.getAll(cuuid);
      await transaction.done;
      return data;
    } catch (error) {
      throw new Error(String(error));
    }
  },
);


export const deleteVehicleReport = createAsyncThunk<string, string, {rejectValue: string}>(
  "vehicleReport/delete",
  async (uuid: string, {rejectWithValue}) => {
    try {
        const db = await getDB();
        const transaction = db.transaction("vehicle_report", "readwrite");
        const store = transaction.objectStore("vehicle_report");
        const index = store.index("uuid");
        const data = await index.get(uuid);
        await store.delete(data.id);
        await transaction.done
        return uuid; 
    } catch (error) {
      throw rejectWithValue(String(error))
    }
  }
)

export const deleteAllVehicleReport = createAsyncThunk<void, string, {rejectValue:string}> (
  "vehicleReport/deleteAll",
  async (cuuid:string, {rejectWithValue}) => {
    try {
        const db = await getDB()
        const transaction = db.transaction("vehicle_report", "readwrite")
        const store = transaction.objectStore("vehicle_report")
        const index = store.index("cuuid")
        const results:VehicleReport[] = await index.getAll(cuuid)
        results.forEach((item)=>{
          if(item.id) store.delete(item.id)
        })
        await transaction.done
    } catch (error) {
        throw rejectWithValue(String(error))
    }
  }
)

export const syncAllVehicleReport = createAsyncThunk<VehicleReport, string, {rejectValue: string}> (
   "vehicleReport/syncAll",
  async (uuid, {rejectWithValue}) => {
    try {
      const db = await getDB()
      const selectTransaction = db.transaction("vehicle_report", "readonly")
      const selectStore = selectTransaction.objectStore("vehicle_report")
      const selectIndex = selectStore.index("uuid")
      const result:VehicleReport = await selectIndex.get(uuid)
      await selectTransaction.done
      const formData = new FormData()
      if(result){
        for (const [key, value] of Object.entries(result))
          formData.append(key, String(value))
      }
      
      const response = await syncVehicleReport(formData)
      const newData = {
        ...result,
        ...response
      }
      const updateTransaction = db.transaction("vehicle_report", "readwrite")
      const updateStore = updateTransaction.objectStore("vehicle_report")
      await updateStore.put(newData)
      
      await updateTransaction.done
      return newData
    } catch (error) {
      if (isAxiosError(error)){
        return rejectWithValue(error.response?.data.detail)
      } else {
        return rejectWithValue(String(error))
      }
    }
  } 
)

type SliceType = {
  data: VehicleReport[];
  loading: boolean;
  error?: string;
  syncedCompleted: number;
};

const initialState: SliceType = {
  data: [],
  loading: false,
  error: undefined,
  syncedCompleted: 0
};

const VehicleSlice = createSlice({
  name: "vehicleReport",
  initialState: initialState,
  reducers: {
    filterVehicle: (state, action) => {
      state.loading = true; 
      state.data = action.payload;
      state.loading = false;
    },
    resetCompleted: (state) => {
      state.syncedCompleted = 0;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(addVehicleReport.pending, (state) => {
        state.loading = true;
      })
      .addCase(addVehicleReport.fulfilled, (state, action) => {
        state.loading = false;
        state.data.push(action.payload);
      })
      .addCase(addVehicleReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
      // FETCH VEHICLE REPORT
    builder
      .addCase(fetchVehicleReport.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchVehicleReport.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchVehicleReport.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
      // EDIT VEHICLE REPORT
      builder
      .addCase(editVehicleReport.pending, (state) => {
        state.loading = true;
        })
      .addCase(editVehicleReport.fulfilled, (state, action)=> {
        state.loading = false;
        const item = state.data.find((item)=> item.id === action.payload.id)
        if (item) {
          Object.assign(item, action.payload)
        }
      })
      .addCase(editVehicleReport.rejected, (state, payload )=> {
        state.loading = false
        state.error = payload.error.message;
      })
      // DELETE VEHICLE REPORT
      builder
      .addCase(deleteVehicleReport.fulfilled, (state, action)=> {
        state.data = state.data.filter((item)=> item.uuid !== action.payload)
      })
      .addCase(deleteVehicleReport.rejected, (state, action)=> {
        state.error = action.error.message
      });
      // SYNC VEHICLE REPORT
      builder
      .addCase(syncAllVehicleReport.fulfilled, (state, action)=>{
        const item = state.data.find((item)=>item.uuid === action.payload.uuid)
        if (item){
          Object.assign(item, action.payload)
        }
        state.syncedCompleted ++ 
      })
  },
});
export const {filterVehicle, resetCompleted} = VehicleSlice.actions;
export default VehicleSlice.reducer;
