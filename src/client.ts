const BASE_URL = "https://api.irail.be";

const headers = {
  "User-Agent": "iRail-MCP/1.0.0 (github.com/Hyphonical)",
};

export async function irailFetch<T>(
  path: string,
  params: Record<string, string>
): Promise<T> {
  const url = new URL(path, BASE_URL);
  url.searchParams.set("format", "json");

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      url.searchParams.set(key, value);
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url.toString(), {
      signal: controller.signal,
      headers,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      let errorMessage = `iRail API error: ${response.status}`;
      try {
        const body = await response.json();
        if (body.message) {
          errorMessage = body.message;
        }
      } catch {
        // ignore parse errors
      }
      throw new Error(errorMessage);
    }

    return (await response.json()) as T;
  } catch (error) {
    clearTimeout(timeout);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("iRail API request timed out after 10 seconds");
    }
    throw error;
  }
}
