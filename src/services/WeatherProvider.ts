// Interface kept intentionally thin so a real API (e.g. Open-Meteo) can be
// dropped in later without the dashboard changing at all.
export interface WeatherSnapshot {
  city: string;
  tempC: number;
  condition: "sunny" | "cloudy" | "rainy" | "partly_cloudy" | "windy";
  summary: string;
}

export interface WeatherProvider {
  getToday(): Promise<WeatherSnapshot>;
}

class MockWeatherProvider implements WeatherProvider {
  async getToday(): Promise<WeatherSnapshot> {
    // Deterministic-ish mock for Santiago in winter (July–August).
    const month = new Date().getMonth();
    const isWinter = month === 5 || month === 6 || month === 7;
    return {
      city: "Santiago",
      tempC: isWinter ? 12 : 22,
      condition: isWinter ? "cloudy" : "sunny",
      summary: isWinter ? "Cool and overcast" : "Clear skies",
    };
  }
}

export const weatherProvider: WeatherProvider = new MockWeatherProvider();
