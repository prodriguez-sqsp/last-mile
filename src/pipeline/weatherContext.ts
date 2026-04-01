const WEATHER_KEYWORDS = /\b(weather|temperature|forecast|sunny|rainy|cloudy|snow|wind|humidity|degrees|season|climate|hot|cold|warm|rain|storm|fog)\b/i

/** Check if a prompt contains weather-related keywords. */
export function detectWeatherPrompt(prompt: string): boolean {
  return WEATHER_KEYWORDS.test(prompt)
}

/** Weather data structure from OpenWeather API. */
export interface WeatherData {
  city: string
  tempF: number
  conditions: string
  humidity: number
}

/** Build the weather context string for injection into the user message. */
export function buildWeatherContext(weather: WeatherData): string {
  return `\n\n---\nCURRENT LOCAL WEATHER (USE THESE EXACT VALUES):\nCity: ${weather.city}\nTemperature: ${Math.round(weather.tempF)}°F\nConditions: ${weather.conditions}\nHumidity: ${weather.humidity}%\n---`
}

/** Build the date/time context string for injection into the user message. */
export function buildDateContext(now?: Date): string {
  const d = now ?? new Date()
  return `\n\n---\nCURRENT DATE AND TIME: ${d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} (server local time)\n---`
}
