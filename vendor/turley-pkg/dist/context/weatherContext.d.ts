/** Check if a prompt contains weather-related keywords. */
export declare function detectWeatherPrompt(prompt: string): boolean;
/** Weather data structure from OpenWeather API. */
export interface WeatherData {
    city: string;
    tempF: number;
    conditions: string;
    humidity: number;
}
/** Build the weather context string for injection into the user message. */
export declare function buildWeatherContext(weather: WeatherData): string;
/** Build the date/time context string for injection into the user message. */
export declare function buildDateContext(now?: Date): string;
