import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { VehicleReport } from '@/types/construction';
import { getDB } from '@/lib/db';


// ASYNCTHUNKS

export const addVehicleReport = createAsyncThunk<VehicleReport, VehicleReport> (
  'vehicleReport/add',
  async (vehicleReport: VehicleReport) => {
      const db = await getDB();
      const transaction = db.transaction("vehicle_report", "readwrite");
      const store = transaction.objectStore("vehicle_report")
      await store.add(vehicleReport);
      return vehicleReport;
  }
)

export const fetchVehicleReport  = createAsyncThunk<VehicleReport[], string>(
  'vehicleReport/fetch',
  async (cuuid: string) => {
    try {
      const db = await getDB();
    const transaction = db.transaction("vehicle_report", "readonly")
    const store = transaction.objectStore("vehicle_report")
    const index = store.index("cuuid")
    const data = await index.getAll(cuuid)
    return data
    } catch (error) {
      throw new Error(String(error))
    }
    
  }
)

      



type SliceType = {
  data: VehicleReport[];
  loading: boolean;
  error?: string
}

const initialState:SliceType = {
  data: [],
  loading: false,
  error: undefined,
}


const VehicleSlice = createSlice({
  name: "vehicleReport",
  initialState: initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
    .addCase(addVehicleReport.pending, (state) => {
        state.loading = true;
        
    })
    .addCase(addVehicleReport.fulfilled, (state, action) => {
        state.loading = false;
        const maxId = Math.max(...state.data.map(item => item.id ?? 0))
        action.payload.id = maxId + 1;
        state.data.push(action.payload);
    })
    .addCase(addVehicleReport.rejected, (state, action) => {
      state.loading = false;
      state.error= action.error.message;
    });

    builder
    .addCase(fetchVehicleReport.pending, (state) => {
      state.loading = true;      
    })
    .addCase(fetchVehicleReport.fulfilled, (state, action) => {
      state.loading = false
      state.data = action.payload;
    })
    .addCase(fetchVehicleReport.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message
    })

  } 
})
  
export default VehicleSlice.reducer;