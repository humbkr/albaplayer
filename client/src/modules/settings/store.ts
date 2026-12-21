import { createAsyncThunk } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { initLibrary } from 'modules/library/store'
import libraryAPI from 'modules/library/api'
import { processApiError } from 'api/helpers'
import { getSettings } from 'api/api'
import { createAppSlice } from 'store/createAppSlice'
import type { ThemeSettings } from 'themes'
import { defaultThemeSettings } from 'themes'

type Settings = {
  libraryPath: string
  coversPreferredSource: string
  disableLibrarySettings: boolean
  version: string
  libraryLastUpdated: string
}

export type ScanStep = 'COUNTING' | 'SCANNING' | 'CLEANING_UP'

export type ScanProgress = {
  step: ScanStep
  // Progress of the current step.
  filesProcessed: number
  filesTotal: number
}

export type SettingsStateType = {
  library: {
    isUpdating: boolean
    // True while the updateLibrary mutation is in flight: the scan progress
    // must not be polled before the server has registered the new scan.
    isStartingScan: boolean
    scanProgress: ScanProgress
    // Errors reported by the server for the last scan (e.g. unreadable folders).
    scanErrors: string[]
    error: string
    config: Settings | object
  }
  theme: ThemeSettings
}

const initialScanProgress: ScanProgress = {
  step: 'COUNTING',
  filesProcessed: 0,
  filesTotal: 0,
}

export const initialState: SettingsStateType = {
  library: {
    isUpdating: false,
    isStartingScan: false,
    scanProgress: initialScanProgress,
    scanErrors: [],
    error: '',
    config: {},
  },
  theme: defaultThemeSettings,
}

const updateLibrary = createAsyncThunk('settings/updateLibrary', async () => {
  const response = await libraryAPI.scanLibrary()

  return response.data
})

const eraseLibrary = createAsyncThunk(
  'settings/eraseLibrary',
  async (_, thunkAPI) => {
    const response = await libraryAPI.emptyLibrary()

    // TODO: reset rtkQuery cache.

    thunkAPI.dispatch(initLibrary(true))

    return response.data
  }
)

const initSettings = createAsyncThunk('settings/init', async () => {
  const response = await getSettings()

  return response.data.settings
})

export const settingsSlice = createAppSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTheme(state, action: PayloadAction<ThemeSettings>) {
      state.theme = action.payload
    },
    setScanProgress(state, action: PayloadAction<ScanProgress>) {
      state.library.scanProgress = action.payload
      state.library.isUpdating = true
    },
    setLibraryNotUpdating(state) {
      state.library.isUpdating = false
      state.library.scanProgress = initialScanProgress
    },
    setScanErrors(state, action: PayloadAction<string[]>) {
      state.library.scanErrors = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(initSettings.fulfilled, (state, action) => {
      state.library.error = ''
      state.library.config = action.payload
    })
    builder.addCase(initSettings.rejected, (state, action) => {
      state.library.error = processApiError(action.payload)
    })
    builder.addCase(updateLibrary.pending, (state) => {
      state.library.error = ''
      state.library.scanErrors = []
      state.library.isUpdating = true
      state.library.isStartingScan = true
    })
    builder.addCase(updateLibrary.fulfilled, (state) => {
      state.library.error = ''
      state.library.isStartingScan = false
      // IsUpdating stays true — the scan runs asynchronously on the server.
      // Polling will set it to false when the scan completes.
    })
    builder.addCase(updateLibrary.rejected, (state, action) => {
      state.library.error = processApiError(action.payload)
      state.library.isUpdating = false
      state.library.isStartingScan = false
    })
    builder.addCase(eraseLibrary.pending, (state) => {
      state.library.error = ''
      state.library.isUpdating = true
    })
    builder.addCase(eraseLibrary.fulfilled, (state) => {
      state.library.error = ''
      state.library.isUpdating = false
    })
    builder.addCase(eraseLibrary.rejected, (state, action) => {
      state.library.error = processApiError(action.payload)
      state.library.isUpdating = false
    })
  },
})

export { initSettings, updateLibrary, eraseLibrary }
export const {
  setTheme,
  setScanProgress,
  setLibraryNotUpdating,
  setScanErrors,
} = settingsSlice.actions
