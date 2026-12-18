/* v8 ignore start */

import React from 'react'
import { createRoot } from 'react-dom/client'
import {
  installAppLogging,
  reactRootLoggingOptions,
} from 'modules/logs/appLogging'
import App from './App'
import './index.css'

// First, so that errors happening while the app starts are recorded.
installAppLogging()

const container = document.getElementById('root')
const root = createRoot(container!, reactRootLoggingOptions)

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
