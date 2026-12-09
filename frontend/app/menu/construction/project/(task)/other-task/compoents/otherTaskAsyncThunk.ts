import { createAsyncThunk } from '@reduxjs/toolkit';
import {OtherTaskType} from "@/types/construction"
import {getDB} from "@/lib/db"


export const fetchOtherTask = createAsyncThunk<OtherTaskType[],string, {rejectValue: string}>(
    "otherTask/fetch",
    async (cuuid,{rejectWithValue}) => {
        try {
            const db = await getDB()
            const transaction = db.transaction("other_task", "readonly")
            const store = transaction.objectStore("other_task")
            const index = store.index("cuuid")
            const result:OtherTaskType[] = await index.getAll(cuuid)
            return result
        } catch (error) {
            return rejectWithValue(String(error))
        }
    }
)

export const submitOtherTask = createAsyncThunk<OtherTaskType, OtherTaskType, {rejectValue: string}> (
    "otherTask/submit",
    async(data, {rejectWithValue})=>{
        try {
            const db = await getDB()
            const transaction = db.transaction("other_task", "readwrite")
            const store = transaction.objectStore("other_task")
            await store.add(data)
            await transaction.done
            return data
        } catch (error) {
            return rejectWithValue(String(error))
        }
    }
)

