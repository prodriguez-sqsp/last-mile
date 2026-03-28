// Types
export type {
  SiteContext,
  IdeaItem,
  PositionConfig,
  GenerationConfig,
  PreparedRequest,
  StreamHandle,
} from './types'
export { DEFAULT_POSITIONS, DEFAULT_CONFIG } from './types'

// Prompt building
export { buildSystemPrompt } from './prompt/buildSystemPrompt'
export { buildImageCatalog } from './prompt/buildImageCatalog'

// Streaming JSON parsing
export { extractAndEmitIdeas } from './parsing/extractAndEmitIdeas'

// Context helpers
export { detectWeatherPrompt, buildWeatherContext, buildDateContext } from './context/weatherContext'
export type { WeatherData } from './context/weatherContext'

// Request builders (pure functions returning fetch-ready objects)
export { buildGenerateIdeaRequests } from './orchestration/generateIdeas'
export { buildSuggestPromptRequest } from './orchestration/suggestPrompt'
export { buildCraftNotesRequest } from './orchestration/craftNotes'

// Client-side SSE stream consumer
export { streamIdeas } from './streaming/streamIdeas'

// Context loader (Node-only — for browser, import turley.context.json directly)
export { loadContext } from './context/loadContext'
