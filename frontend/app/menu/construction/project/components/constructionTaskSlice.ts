import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { LineConstructionType, OtherTaskType } from "@/types/construction";
import type { Select } from "@/types/select-type";
import { GetConductorName, GetNeutralName } from "@/lib/actions/conductor";
import { getDB } from "@/lib/db";
import { GetTransformerType } from "@/lib/actions/transformer";
import type { TransformerInstallation } from "@/types/transformer";
import { DeleteRecordType } from "@/types/delete";
import { syncLine, syncTransformer } from "@/lib/actions/construction";
import axios from "axios";
import { submitOtherTask, fetchOtherTask, updateOtherTaskPctAcc, deleteOtherTask, syncOtherTask} from '../(task)/other-task/compoents/otherTaskAsyncThunk';

// FETCH CONSTRUCTION TASK
export const fetchConstructionTask = createAsyncThunk<
  LineConstructionType[] | TransformerInstallation[],
  string,
  { rejectValue: string,}
>("constructionTask/fetchConstructionTask", async (cuuid: string, {dispatch}) => {
  try {
    const db = getDB();
    const transaction = (await db).transaction(
      "line_constructions",
      "readonly",
    );
    const store = transaction.objectStore("line_constructions");
    const index = store.index("cuuid");
    const result = await index.getAll(cuuid);
    const reverse = result.reverse();

    const conductorData = await GetConductorName();
    const neutralData = await GetNeutralName();

    reverse.forEach((line) => {
      line.conductor = conductorData?.find(
        (item) => item.id === line.conductor,
      )?.name;
      line.neutral = neutralData?.find(
        (item) => item.id === line.neutral,
      )?.name;
    });
    const filetere_line_construction = reverse.filter(
      (line) => !line.is_deleted,
    );

    const transformer_type = await GetTransformerType();
    const transformerDataTransaction = (await db).transaction(
      "transformer_constructions",
      "readonly",
    );
    const transformerStore = transformerDataTransaction.objectStore(
      "transformer_constructions",
    );
    const transformerIndex = transformerStore.index("cuuid");
    const transformerResult = await transformerIndex.getAll(cuuid);
    const transformerReverse = transformerResult.reverse();

    transformerReverse.forEach((transformer) => {
      transformer.transformer_type = transformer_type?.find(
        (item) => item.id === transformer.transformer_type,
      )?.name;
    });

    const transformerReverseFilter = transformerReverse.filter(
      (transformer) => !transformer.is_deleted,
    );
    const otherTask = await dispatch(fetchOtherTask(cuuid)).unwrap()
    return [...filetere_line_construction, ...transformerReverseFilter, ...otherTask].sort(
      (a, b) => {
        const dateA = new Date(a.date_accomplished ?? a.date).getDate();
        const dateB = new Date(b.date_accomplished ?? b.date).getDate();
        return dateB - dateA;
      },
    );
  } catch (error) {
    console.error(error);
    throw error;
  }
});

export const deleteAllConstructionTask = createAsyncThunk<void, string>(
  "constructionTask/deleteAll",
  async (cuuid, { rejectWithValue }) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("line_constructions", "readwrite");
      const lineStore = transaction.objectStore("line_constructions");
      const index = lineStore.index("cuuid");
      const result: LineConstructionType[] = await index.getAll(cuuid);
      result.forEach((item) => {
        if (item.id) lineStore.delete(item.id);
      });

      const transformerTransaction = db.transaction(
        "transfomer_constructions",
        "readwrite",
      );
      const dtStore = transformerTransaction.objectStore(
        "transfomer_constructions",
      );
      const dtIndex = dtStore.index("cuuid");
      const dtResult: TransformerInstallation[] = await dtIndex.getAll(cuuid);
      dtResult.forEach((item) => {
        if (item.id) dtStore.delete(item.id);
      });
      await Promise.all([transaction.done, transformerTransaction.done]);
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);

//  LINE CONSTRUCTION ----------------------------------------------------------
export const syncLineTask = createAsyncThunk<
  LineConstructionType,
  string,
  { rejectValue: string }
>("constructionTask/syncLineTask", async (uuid, { rejectWithValue }) => {
  try {
    const db = await getDB();
    const getTransaction = db.transaction("line_constructions", "readonly");
    const getStore = getTransaction.objectStore("line_constructions");
    const getIndex = getStore.index("uuid");
    const result: LineConstructionType = await getIndex.get(uuid);
    const formData = new FormData();
    for (const [key, value] of Object.entries(result)) {
      if (value === undefined || value === null) continue;
      if (value instanceof File) {
        formData.append(key, value);
      } else {
        formData.append(key, String(value));
      }
    }

    const response = await syncLine(formData);
    // UPDATE THE INDEX DB
    const updatedData = {
      ...result,
      ...response,
    };
    const updateTransaction = db.transaction("line_constructions", "readwrite");
    const updateStore = updateTransaction.objectStore("line_constructions");
    await updateStore.put(updatedData);
    return updatedData;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return rejectWithValue(`${uuid} ${error.response?.data.detail}`);
    }
    return rejectWithValue(String(error));
  }
});

export const fetchConductorData = createAsyncThunk<Select[], void>(
  "constructionTask/fetchConductorData",
  async () => {
    try {
      const conductorData = await GetConductorName();
      return conductorData ?? [];
    } catch (error) {
      throw error;
    }
  },
);

export const fetchNeutralData = createAsyncThunk<Select[], void>(
  "constructionTask/fetchNeutralData",
  async () => {
    try {
      const neutralData = await GetNeutralName();
      return neutralData ?? [];
    } catch (error) {
      throw error;
    }
  },
);

export const AddContructionLinetoDb = createAsyncThunk<
  LineConstructionType,
  LineConstructionType
>(
  "constructionTask/AddContructionLintoDb",
  async (data: LineConstructionType, { rejectWithValue }) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("line_constructions", "readwrite");
      const store = transaction.objectStore("line_constructions");
      await store.add(data);
      const index = store.index("uuid");
      const result = await index.get(data.uuid);
      await transaction.done;
      return result;
    } catch (error) {
      if (error) return rejectWithValue("Error adding construction activity");
    }
  },
);

export const fetchConstructionLineDetail = createAsyncThunk<
  LineConstructionType,
  string,
  { rejectValue: string }
>("constructionTask/fetchConstructionLineDetail", async (uuid: string) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("line_constructions", "readonly");
    const store = transaction.objectStore("line_constructions");
    const index = store.index("uuid");
    const result = await index.get(uuid);
    const conductorData = await GetConductorName();
    const neutralData = await GetNeutralName();
    result.conductor = conductorData?.find(
      (item) => item.id === result.conductor,
    )?.id;
    result.neutral = neutralData?.find(
      (item) => item.id === result.neutral,
    )?.id;
    return result;
  } catch (error) {
    console.error(error);
    throw new Error("Error fetching construction line detail");
  }
});

export const updateConstructionLineDetail = createAsyncThunk<
  LineConstructionType,
  LineConstructionType,
  { rejectValue: string }
>("constructionTask/updateConstructionLineDetail", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("line_constructions", "readwrite");
    const store = transaction.objectStore("line_constructions");
    await store.put(data);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error updating construction line detail");
  }
});

export const deleteConstructionLineDetail = createAsyncThunk<
  DeleteRecordType,
  DeleteRecordType,
  { rejectValue: string }
>("constructionTask/deleteConstructionLineDetail", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("line_constructions", "readwrite");
    const store = transaction.objectStore("line_constructions");
    const index = store.index("uuid");
    const result: LineConstructionType = await index.get(data.uuid);
    if (result.id) await store.delete(result.id);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error deleting construction line detail");
  }
});

export type PctAcc = {
  uuid: string;
  pct_acc?: number;
};

export const updateLineConstructionPctAcc = createAsyncThunk<
  PctAcc,
  PctAcc,
  { rejectValue: string }
>(
  "constructionTask/updateLineConstructionPctAcc",
  async (data, { rejectWithValue }) => {
    try {
      const db = await getDB();
      const transaction = db.transaction("line_constructions", "readwrite");
      const store = transaction.objectStore("line_constructions");
      const index = store.index("uuid");
      const storedData: LineConstructionType = await index.get(data.uuid);
      storedData.pct_acc = data.pct_acc;
      storedData.is_synced = false;
      storedData.datetime_synced = undefined;
      await store.put(storedData);
      await transaction.done;
      return data;
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);
//  LINE CONSTRUCTION ----------------------------------------------------------

// =================================== TRANSFORMER =====================================
export const syncTransformerTask = createAsyncThunk<TransformerInstallation, string, {rejectValue: string}> (
  "constructionTask/SyncTransformerConstruction",
  async (uuid, {rejectWithValue}) => {
    try {
        const db = await getDB();
        const getTransaction = db.transaction("transformer_constructions");
        const getStore = getTransaction.objectStore("transformer_constructions");
        const index = getStore.index("uuid");
        const result:TransformerInstallation = await index.get(uuid)
        const formData = new FormData();
        // PROCESS DATA INTO FORM DATA
        if(result){
          for (const [key, value ] of Object.entries(result)){
            if(value === undefined || value === null) continue;
            if(value instanceof File){
              formData.append(key, value);
            }else{
              formData.append(key, String(value));
            }
          }
        }
        console.log("formData", [...formData.entries()])
        // SEND FORM TO THE BACKEND
        const response = await syncTransformer(formData);
        console.log("Response", response)
        const updateTransaction = db.transaction("transformer_constructions", "readwrite")
        const updateStore = updateTransaction.objectStore("transformer_constructions");
        const newData = {
          ...result,
          ...response
        }
        await updateStore.put(newData)
        return newData
    } catch (error) {
      if(axios.isAxiosError(error)){
        return rejectWithValue(error.response?.data.detail)
      }else{
        return rejectWithValue(String(error))
      }
    }
  }
)


export const fetchTransformerType = createAsyncThunk<
  Select[],
  void,
  { rejectValue: string }
>("constructionTask/fetchTransformerType", async () => {
  try {
    const transformerType = await GetTransformerType();
    return transformerType ?? [];
  } catch (error) {
    console.error(error);
    throw new Error("Error fetching transformer type");
  }
});

export const AddTransformertoDb = createAsyncThunk<
  TransformerInstallation,
  TransformerInstallation,
  { rejectValue: string }
>("constructionTask/AddTransformertoDb", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction(
      "transformer_constructions",
      "readwrite",
    );
    const store = transaction.objectStore("transformer_constructions");
    await store.add(data);
    const index = store.index("uuid");
    const result = await index.get(data.uuid);
    await transaction.done;

    const transformer_type = await GetTransformerType();
    const newData: TransformerInstallation = {
      ...result,
      transformer_type:
        transformer_type?.find((item) => item.id === data.transformer_type)
          ?.name ?? "",
    };
    return newData;
  } catch (error) {
    console.error(error);
    throw new Error("Error adding transformer type");
  }
});

export const editTransformerDetail = createAsyncThunk<
  TransformerInstallation,
  TransformerInstallation,
  { rejectValue: string }
>("constructionTask/editTransformerDetail", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction(
      "transformer_constructions",
      "readwrite",
    );
    const store = transaction.objectStore("transformer_constructions");
    await store.put(data);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error updating transformer detail");
  }
});

export const fetchTransformerDetail = createAsyncThunk<
  TransformerInstallation,
  string,
  { rejectValue: string }
>("constructionTask/fetchTransformerDetail", async (uuid: string) => {
  try {
    const db = await getDB();
    const transaction = db.transaction("transformer_constructions", "readonly");
    const store = transaction.objectStore("transformer_constructions");
    const index = store.index("uuid");
    const result = await index.get(uuid);
    const transformerTypeData = await GetTransformerType();
    result.transformer_type = transformerTypeData?.find(
      (item) => item.id === result.transformer_type,
    )?.id;
    return result;
  } catch (error) {
    console.error(error);
    throw new Error("Error fetching transformer detail");
  }
});

export const deleteTransformer = createAsyncThunk<
  DeleteRecordType,
  DeleteRecordType,
  { rejectValue: string }
>("constructionTask/deleteTransformer", async (data) => {
  try {
    const db = await getDB();
    const transaction = db.transaction(
      "transformer_constructions",
      "readwrite",
    );
    const store = transaction.objectStore("transformer_constructions");
    const index = store.index("uuid");
    const result: TransformerInstallation = await index.get(data.uuid);
    if (result.id) await store.delete(result.id);
    await transaction.done;
    return data;
  } catch (error) {
    console.error(error);
    throw new Error("Error deleting transformer");
  }
});

export const updateTransformerInstallationPctAcc = createAsyncThunk<
  PctAcc,
  PctAcc,
  { rejectValue: string }
>(
  "constructionTask/updateTransformerInstallationPctAcc",
  async (data, { rejectWithValue }) => {
    try {
      const db = await getDB();
      const transaction = db.transaction(
        "transformer_constructions",
        "readwrite",
      );
      const store = transaction.objectStore("transformer_constructions");
      const index = store.index("uuid");
      const result: TransformerInstallation = await index.get(data.uuid);
      result.pct_acc = data.pct_acc;
      result.is_synced = false;
      result.datetime_synced = undefined;
      await store.put(result);
      await transaction.done;
      return data;
    } catch (error) {
      throw rejectWithValue(String(error));
    }
  },
);

// =================================== TRANSFORMER =====================================

type ConstructionTaskType = (LineConstructionType | TransformerInstallation | OtherTaskType)[];

type ConstructionTaskState = {
  construction_task: ConstructionTaskType;
  conductor: Select[] | [];
  neutral: Select[] | [];
  transformer_type: Select[] | [];
  error?: string;
  loading: boolean;
  syncCompleted: number;
  syncError?: string;
};

const initialState: ConstructionTaskState = {
  construction_task: [],
  conductor: [],
  transformer_type: [],
  error: undefined,
  loading: false,
  neutral: [],
  syncCompleted: 0,
  syncError: undefined,
};

export const constructionTaskSlice = createSlice({
  name: "constructionTask",
  initialState,
  reducers: {
    filterData: (state, action) => {
      state.loading = true;
      state.construction_task = action.payload;
      state.loading = false;
    },
    resetCompleted: (state) => {
      state.syncCompleted = 0;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(
        fetchConstructionTask.fulfilled,
        (state, action: PayloadAction<ConstructionTaskType>) => {
          state.construction_task = action.payload;
          state.error = "";
          state.loading = false;
        },
      )
      .addCase(fetchConstructionTask.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchConstructionTask.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching construction task";
      });
    builder

      // CONDUCTOR DATA
      .addCase(
        fetchConductorData.fulfilled,
        (state, action: PayloadAction<Select[]>) => {
          state.conductor = action.payload;
          state.error = "";
          state.loading = false;
        },
      )
      .addCase(fetchConductorData.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchConductorData.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching conductor data";
      })

      // NEUTRAL DATA
      .addCase(
        fetchNeutralData.fulfilled,
        (state, action: PayloadAction<Select[]>) => {
          state.neutral = action.payload;
          state.error = "";
          state.loading = false;
        },
      )
      .addCase(fetchNeutralData.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchNeutralData.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching neutral data";
      })

      // ADD CONSTRUCTION LINE DATA
      .addCase(AddContructionLinetoDb.fulfilled, (state, action) => {
        state.loading = false;
        state.error = "";

        const newData = {
          ...action.payload,
          conductor: state.conductor.find(
            (item) => item.id === action.payload.conductor,
          )?.name as string,
          neutral: state.neutral.find(
            (item) => item.id === action.payload.neutral,
          )?.name as string,
        };
        state.construction_task = [
          newData,
          ...(state.construction_task as LineConstructionType[]),
        ];
      })
      .addCase(AddContructionLinetoDb.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(AddContructionLinetoDb.rejected, (state) => {
        state.loading = false;
        state.error = "Error adding construction line";
      })
      // FETCH CONSTRUCTION LINE DETAIL
      .addCase(fetchConstructionLineDetail.fulfilled, (state) => {
        state.loading = false;
        state.error = "";
      })
      .addCase(fetchConstructionLineDetail.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchConstructionLineDetail.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching construction line detail";
      })
      // UPDATE CONSTRUCTION LINE DETAIL
      .addCase(
        updateConstructionLineDetail.fulfilled,
        (state, action: PayloadAction<LineConstructionType>) => {
          state.construction_task = state.construction_task.map((item) => {
            if (item.id === action.payload.id) {
              return action.payload;
            }
            return item;
          });
          state.loading = false;
          state.error = "";
        },
      )
      .addCase(updateConstructionLineDetail.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(updateConstructionLineDetail.rejected, (state) => {
        state.loading = false;
        state.error = "Error updating construction line detail";
      })
      .addCase(deleteConstructionLineDetail.fulfilled, (state, action) => {
        state.construction_task = state.construction_task.filter(
          (item) => item.uuid !== action.payload.uuid,
        );
        state.loading = false;
        state.error = "";
      })
      .addCase(deleteConstructionLineDetail.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(deleteConstructionLineDetail.rejected, (state) => {
        state.loading = false;
        state.error = "Error deleting construction line";
      });

    // TRANSFORMER DATA
    builder
      .addCase(fetchTransformerType.fulfilled, (state, action) => {
        state.loading = true;
        state.transformer_type = action.payload;
        state.loading = false;
      })
      .addCase(fetchTransformerType.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchTransformerType.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching transformer type";
      })
      // ADD TRANSFORMER
      .addCase(AddTransformertoDb.fulfilled, (state, action) => {
        state.loading = false;
        state.error = "";
        state.construction_task = [
          action.payload,
          ...(state.construction_task as TransformerInstallation[]),
        ];
      })
      .addCase(AddTransformertoDb.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(AddTransformertoDb.rejected, (state) => {
        state.loading = false;
        state.error = "Error adding transformer";
      })
      // EDIT TRANSFORMER
      .addCase(editTransformerDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.error = "";

        state.construction_task = state.construction_task.map((item) => {
          if (item.id === action.payload.id) {
            return action.payload;
          }
          return item;
        });
      })
      .addCase(editTransformerDetail.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(editTransformerDetail.rejected, (state) => {
        state.loading = false;
        state.error = "Error editing transformer";
      })
      // FETCH TRANSFORMER DETAIL
      .addCase(fetchTransformerDetail.fulfilled, (state) => {
        state.loading = false;
        state.error = "";
      })
      .addCase(fetchTransformerDetail.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(fetchTransformerDetail.rejected, (state) => {
        state.loading = false;
        state.error = "Error fetching transformer detail";
      })
      // DELETE TRANSFORMER
      .addCase(deleteTransformer.fulfilled, (state, action) => {
        state.loading = false;
        state.error = "";
        state.construction_task = state.construction_task.filter(
          (item) => item.uuid !== action.payload.uuid,
        );
      })
      .addCase(deleteTransformer.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(deleteTransformer.rejected, (state) => {
        state.loading = false;
        state.error = "Error deleting transformer";
      });

    // LINE CONSTRUCTION PCT ACCOMPLISHED
    builder
      .addCase(updateLineConstructionPctAcc.fulfilled, (state, action) => {
        const item = state.construction_task.find(
          (item) => item.uuid === action.payload.uuid,
        );
        if (item) {
          item.pct_acc = action.payload.pct_acc;
          item.is_synced = false;
          item.datetime_synced = undefined;
        }
      })
      .addCase(updateLineConstructionPctAcc.rejected, (state, action) => {
        state.error = action.error.message ?? "Error updating pct_acc";
      });

    // TRANSFORMER INSTALLATION PERCENT ACCOMPLISHED
    builder
      .addCase(
        updateTransformerInstallationPctAcc.fulfilled,
        (state, action) => {
          const item = state.construction_task.find(
            (item) => item.uuid === action.payload.uuid,
          );
          if (item) {
            item.pct_acc = action.payload.pct_acc;
            item.is_synced = false;
            item.datetime_synced = undefined;
          }
        },
      )
      .addCase(
        updateTransformerInstallationPctAcc.rejected,
        (state, action) => {
          state.error = action.error.message ?? "Error updating pct_acc";
        },
      );
    // SYNC LINE CONSTRUCTIONS
    builder
      .addCase(syncLineTask.fulfilled, (state, action) => {
        const item = state.construction_task.filter(
          (item) => item.uuid == action.payload.uuid,
        );
        if (item) {
          Object.assign(item, action.payload);
        }
        state.syncCompleted++;
        state.syncError = undefined;
      });
    // SYNC TRANSFORMER CONSTRUCTIONS
    builder
      .addCase(syncTransformerTask.fulfilled,(state,action)=>{
        const item = state.construction_task.filter(
          (item) => item.uuid  === action.payload.uuid
        )
        if(item){
          Object.assign(item, action.payload)
        }
        state.syncCompleted ++;
        state.syncError = undefined;
      });


      // OTHER TASK
    builder
        .addCase(submitOtherTask.fulfilled, (state, action)=>{
            state.construction_task.push(action.payload)
            state.loading = false
        })
        .addCase(submitOtherTask.pending, (state)=>{
            state.loading = true
        })
        .addCase(submitOtherTask.rejected, (state, action)=>{
            state.error = action.error.message
            state.loading = false
        });
    builder
    // UPDATE PCT ACCOMPLISHED
        .addCase(updateOtherTaskPctAcc.fulfilled, (state, action)=> {
            const item = state.construction_task.find((item)=>item.uuid === action.payload.uuid)
            if(item){
               Object.assign(item, action.payload)
              }
        })
      // DELETE OTHER TASK
        .addCase(deleteOtherTask.fulfilled, (state, action)=> {
          state.construction_task = state.construction_task.filter((item)=>item.uuid !== action.payload.uuid)
        });
    builder
        .addCase(syncOtherTask.fulfilled, (state, action)=>{
          const item = state.construction_task.find((item)=>item.uuid === action.payload.uuid)
          if (item){ 
            Object.assign(item, action.payload)
          }
        })
  },
});

export const { filterData , resetCompleted} = constructionTaskSlice.actions;
export default constructionTaskSlice.reducer;
