export async function readResult<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    const message = data && typeof data === "object" && "error" in data ? data.error : null;
    throw Error(typeof message === "string" ? message : "The request failed. Please try again.");
  }
  return data as T;
}
