import type { AttendanceStatus } from "@/types/construction";
import { fetchAttendanceStatus } from "@/lib/actions/construction";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getDB } from "@/lib/db";
import { ManPowerStatus } from "@/types/construction";
import { syncManpower } from '@/lib/actions/construction';
import axios from 'axios';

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
export const addManPowerStatus = createAsyncThunk<
  ManPowerStatus,
  ManPowerStatus,
  { rejectValue: string }
>("manPower/addManPower", async (data: ManPowerStatus, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("manpower_status", "readwrite");
    const store = transaction.objectStore("manpower_status");
    await store.add(data);
    const index = store.index("uuid");
    const newData: ManPowerStatus = await index.get(data.uuid);
    await transaction.done;
    const attendaceStatus = await fetchAttendanceStatus();
    newData.attendance_status = attendaceStatus?.find(
      (item) => item.id == newData.attendance_status,
    )?.status;
    return newData;
  } catch (error) {
    console.error(error);
    throw rejectWithValue(String(error));
  }
});

export const getManPowerStatus = createAsyncThunk<
  ManPowerStatus[],
  string,
  { rejectValue: string }
>("manPower/getManPower", async (cuuid: string, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("manpower_status", "readonly");
    const store = transaction.objectStore("manpower_status");
    const index = store.index("cuuid");

    const data: ManPowerStatus[] = await index.getAll(cuuid);

    const attendaceStatus = await fetchAttendanceStatus();
    data.forEach((item) => {
      item.attendance_status = attendaceStatus?.find(
        (status) => status.id === item.attendance_status,
      )?.status;
    });
    const filteredData = data.filter((item) => !item.is_deleted);
    return filteredData as ManPowerStatus[];
  } catch (error) {
    console.error(error);
    throw rejectWithValue(String(error));
  }
});

export const editManPowerStatus = createAsyncThunk<
  ManPowerStatus,
  ManPowerStatus,
  { rejectValue: string }
>("manPower/editManPower", async (data, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("manpower_status", "readwrite");
    const store = transaction.objectStore("manpower_status");
    await store.put(data);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw rejectWithValue(String(error));
  }
});

export const deleteManPowerStatus = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("manPower/deleteManPower", async (uuid, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("manpower_status", "readwrite");
    const store = transaction.objectStore("manpower_status");
    const index = store.index("uuid");
    const data: ManPowerStatus = await index.get(uuid);
    await store.delete(data.id ?? 0);
    await transaction.done;
    return uuid;
  } catch (error) {
    throw rejectWithValue(String(error));
  }
});

export const deleteAllManPowerStatus = createAsyncThunk<
  void,
  string,
  { rejectValue: string }
>("manPower/deleteAll", async (cuuid, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("manpower_status", "readwrite");
    const store = transaction.objectStore("manpower_status");
    const index = store.index("cuuid");
    const result: ManPowerStatus[] = await index.getAll(cuuid);
    result.forEach((item) => {
      if (item.id) store.delete(item.id);
    });
    await transaction.done;
  } catch (error) {
    throw rejectWithValue(String(error));
  }
});


export const syncManPowerStatus = createAsyncThunk<ManPowerStatus, string, {rejectValue:string}>(
  "manPower/syncAll",
  async(uuid,{rejectWithValue}) => {
    try {
        const db = await getDB()
        const selectTransaction = db.transaction("manpower_status", "readonly")
        const selectStore = selectTransaction.objectStore("manpower_status")
        const selectIndex = selectStore.index("uuid")
        const result:ManPowerStatus = await selectIndex.get(uuid)
        
        await selectTransaction.done
        // PROCESS THE RESULT INTO FORM DATA
        const formData = new FormData()
        if(result){
          for (const [key, value] of Object.entries(result)){
            formData.append(key, String(value))
          }
        }
        const response = await syncManpower(formData)
        const newData = {
          ...result,
          ...response
        }
        const updateTransaction = db.transaction("manpower_status", "readwrite")
        const updateStore = updateTransaction.objectStore("manpower_status")
        await updateStore.put(newData);
        await updateTransaction.done
        return newData;

      } catch (error) {
        if(axios.isAxiosError(error)){
          return rejectWithValue(error.response?.data.detail)
        }else{
          return rejectWithValue(String(error))
        }
    }
  }
)
// ======================== MAN POWER STATUS =======================================================

type ManPowerSliceType = {
  attendance: AttendanceStatus[];
  manPower: ManPowerStatus[];
  loading?: boolean;
  error?: string;
  syncCompleted: number
};

const initialState: ManPowerSliceType = {
  attendance: [],
  manPower: [],
  loading: false,
  error: "",
  syncCompleted:0
};

export const ManPowerStatusSlice = createSlice({
  name: "manPower",
  initialState,
  reducers: {
    filderData: (state, action) => {
      state.loading = true;
      state.manPower = action.payload;
      state.loading = false;
    },
    resetCompleted: (state) => {
      state.syncCompleted = 0;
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
        state.error = "";
      })
      .addCase(getAttendanceStatus.rejected, (state, action) => {
        state.error = action.error.message;
        state.loading = false;
      });
    builder
      // ADD MANPOWER STATUS
      .addCase(addManPowerStatus.fulfilled, (state, action) => {
        state.manPower.push(action.payload);
        state.loading = false;
      })
      .addCase(addManPowerStatus.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(addManPowerStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
    // GET MAN POWER
    builder
      .addCase(getManPowerStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.manPower = action.payload;
      })
      .addCase(getManPowerStatus.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(getManPowerStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
    builder
      .addCase(editManPowerStatus.fulfilled, (state, action) => {
        state.loading = false;

        const item = state.manPower.find(
          (item) => item.id == action.payload.id,
        );
        const attendanceStatus = state.attendance.find(
          (item) => item.id === action.payload.attendance_status,
        )?.status;
        if (item) {
          Object.assign(item, {
            ...action.payload,
            attendance_status: attendanceStatus,
          });
        }
      })
      .addCase(editManPowerStatus.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(editManPowerStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
    // DELETE MANPOWER STATUS ITEMS
    builder
      .addCase(deleteManPowerStatus.fulfilled, (state, action) => {
        state.manPower = state.manPower.filter(
          (item) => item.uuid !== action.payload,
        );
      })
      .addCase(deleteManPowerStatus.rejected, (state, action) => {
        state.error = action.error.message;
      });
    //  
    builder
      .addCase(syncManPowerStatus.fulfilled, (state, action)=>{
        const item = state.manPower.find((i) => i.uuid === action.payload.uuid)
        if(item){
          Object.assign(item,action.payload)
        }
        state.syncCompleted ++
      })
  },
});

export const { filderData, resetCompleted } = ManPowerStatusSlice.actions;
export default ManPowerStatusSlice.reducer;
