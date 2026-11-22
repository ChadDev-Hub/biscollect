import type{ AttendanceStatus } from '@/types/construction';
import { fetchAttendanceStatus } from "@/lib/actions/construction";
import {
  createSlice,
  createAsyncThunk,
 
} from "@reduxjs/toolkit";
import { getDB } from '@/lib/db';
import { ManPowerStatus } from '@/types/construction';

export const getAttendanceStatus = createAsyncThunk<AttendanceStatus[], void>(
  "manPower/attendanceStatus",
  async () => {
    try {
      const data = await fetchAttendanceStatus();
      return data ?? [];
    } catch (error) {
      console.error(error);
      throw new Error("Error Occur");
    }
  },
);
// ======================== MAN POWER STATUS =======================================================
export const addManPowerStatus = createAsyncThunk<ManPowerStatus,ManPowerStatus, {rejectValue: string}>(
  "manPower/addManPower",
  async (data:ManPowerStatus, {rejectWithValue}) => {
    try {
      const db = await getDB()
      const transaction = db.transaction("manpower_status", "readwrite")
      const store = transaction.objectStore("manpower_status")
      await store.add(data)

      const attendaceStatus = await fetchAttendanceStatus()
      data.attendance_status  = attendaceStatus?.find((item)=>item.id == data.attendance_status)?.status
      return data
    } catch (error) {
      console.error(error)
      throw rejectWithValue(String(error))
    }
  }
)

export const getManPowerStatus = createAsyncThunk<ManPowerStatus[],string, {rejectValue:string}> (
  "manPower/getManPower",
  async(cuuid: string, {rejectWithValue}) => {
    try {
      const db = await getDB()
      const transaction = db.transaction("manpower_status", "readonly")
      const store = transaction.objectStore("manpower_status")
      const index = store.index("cuuid")
      
      const data:ManPowerStatus[] = await index.getAll(cuuid)

      const attendaceStatus = await fetchAttendanceStatus()
      data.forEach((item)=>{
        item.attendance_status = attendaceStatus?.find((status)=>(status.id === item.attendance_status))?.status
      })

      return data as ManPowerStatus[]
    } catch (error) {
      console.error(error)
      throw rejectWithValue(String(error))
    }
  } 
)
// ======================== MAN POWER STATUS =======================================================

type ManPowerSliceType = {
  attendance: AttendanceStatus[];
  manPower: ManPowerStatus[];
  loading?: boolean;
  error?: string;
};

const initialState: ManPowerSliceType = {
  attendance: [],
  manPower: [],
  loading: false,
  error: "",
};

export const ManPowerStatusSlice = createSlice({
  name: "manPower",
  initialState,
  reducers: {
    filderData:(state, action)=>{
      state.loading = true
      state.manPower = action.payload
      state.loading = false
    }
  },
  extraReducers: (builder) => {
    // GET ATTENDANCE STATUS
    builder
      .addCase(getAttendanceStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.attendance = action.payload;
      })
      .addCase(getAttendanceStatus.pending, (state) => {
        state.loading = true;
        state.error = ""
      })
      .addCase(getAttendanceStatus.rejected, (state, action) => {
        state.error = action.error.message
        state.loading = false      
    });
  builder
  // ADD MANPOWER STATUS
  .addCase(addManPowerStatus.fulfilled, (state, action)=>{
    const maxId = Math.max(...state.manPower.map((item)=>item.id || 0))
    const data = {
      ...action.payload,
      id: maxId + 1
    }
    state.manPower.push(data)
    state.loading=false
  })
  .addCase(addManPowerStatus.pending,(state)=>{
    state.loading = true
    state.error = ""
  })
  .addCase(addManPowerStatus.rejected, (state, action)=>{
    state.loading = false
    state.error = action.error.message 
  });
  // GET MAN POWER
  builder
  .addCase(getManPowerStatus.fulfilled, (state, action)=>{
    state.loading = false
    state.manPower = action.payload
  })
  .addCase(getManPowerStatus.pending, (state)=>{
    state.loading = true
    state.error = ""  
  })
  .addCase(getManPowerStatus.rejected, (state, action)=>{
    state.loading = false
    state.error = action.error.message
  })

  },
});


export const {filderData} = ManPowerStatusSlice.actions
export default ManPowerStatusSlice.reducer