import { syncOther } from "@/lib/actions/construction";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { OtherTaskType } from "@/types/construction";
import { getDB } from "@/lib/db";
import { PctAcc } from "../../../components/constructionTaskSlice";
import { DeleteRecordType } from "@/types/delete";
import { isAxiosError } from "axios";

export const editOtherTask = createAsyncThunk<void, OtherTaskType>(
  "otherTask/edit",
  async (data, {rejectWithValue})=> {
    try {
      const db = await getDB();
      const transaction = db.transaction("other_task", "readwrite");
      const store = transaction.objectStore("other_task")
      await store.put(data)
      await transaction.done
    } catch (error) {
      return rejectWithValue(error)
    }
  }
)



export const fetchOtherTaskDetail = createAsyncThunk<OtherTaskType,string>(
  "otherTask/detail",
  async (uuid:string, {rejectWithValue}) =>{
    try {
      const db  = await getDB()
      const transaction = db.transaction("other_task", "readonly")
      const store = transaction.objectStore("other_task")
      const index = store.index("uuid")
      const result:OtherTaskType = await index.get(uuid)
      await transaction.done
      return result
    } catch (error) {
      return rejectWithValue(error)
    }
  }
)

export const fetchOtherTask = createAsyncThunk<
  OtherTaskType[],
  string,
  { rejectValue: string }
>("otherTask/fetch", async (cuuid, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("other_task", "readonly");
    const store = transaction.objectStore("other_task");
    const index = store.index("cuuid");
    const result: OtherTaskType[] = await index.getAll(cuuid);
    await transaction.done
    return result;
  } catch (error) {
    return rejectWithValue(String(error));
  }
});
export const submitOtherTask = createAsyncThunk<
  OtherTaskType,
  OtherTaskType,
  { rejectValue: string }
>("otherTask/submit", async (data, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("other_task", "readwrite");
    const store = transaction.objectStore("other_task");
    await store.add(data);
    await transaction.done;
    return data;
  } catch (error) {
    return rejectWithValue(String(error));
  }
});
export const updateOtherTaskPctAcc = createAsyncThunk<
  OtherTaskType,
  PctAcc,
  { rejectValue: string }
>("otherTask/updatePctAcc", async (data, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("other_task", "readwrite");
    const store = transaction.objectStore("other_task");
    const index = store.index("uuid");
    const result: OtherTaskType = await index.get(data.uuid);
    result.pct_acc = data.pct_acc;
    result.is_synced = false;
    await store.put(result);
    await transaction.done;
    return result;
  } catch (error) {
    return rejectWithValue(String(error));
  }
});

export const deleteOtherTask = createAsyncThunk<
  DeleteRecordType,
  DeleteRecordType,
  { rejectValue: string }
>("otherTask/delete", async (data, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("other_task", "readwrite");
    const store = transaction.objectStore("other_task");
    const index = store.index("uuid");
    const result: OtherTaskType = await index.get(data.uuid);
    if (result.id) await store.delete(result.id);
    await transaction.done;
    return data;
  } catch (error) {
    return rejectWithValue(String(error));
  }
});


export const syncOtherTask = createAsyncThunk<
  OtherTaskType,
  string,
  { rejectValue: string }
>("otherTask/sync", async (uuid, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const getTransaction = db.transaction("other_task", "readonly");
    const store = getTransaction.objectStore("other_task");
    const index = store.index("uuid");
    const result: OtherTaskType = await index.get(uuid);
    await getTransaction.done
    const formData = new FormData();
    for (const [key, value] of Object.entries(result)) {
      if (value == undefined || value == null) continue;
      if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, String(value));
      }
    }
    const response = await syncOther(formData);
    
    const newData = {
      ...result,
      ...response,
    };
    const updateTransaction = db.transaction("other_task", "readwrite");
    const updateStore = updateTransaction.objectStore("other_task");
    await updateStore.put(newData);
    await updateTransaction.done
    return newData;
  } catch (error) {
    if (isAxiosError(error)) {
      return rejectWithValue(`${error.response?.data.detail}`);
    } else {
      return rejectWithValue(String(error));
    }
  }
});
