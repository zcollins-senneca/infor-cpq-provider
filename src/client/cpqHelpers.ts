import axios from "axios";

export async function postToServer<T = unknown, P = unknown>(
  endpoint: string,
  serverPort: number,
  payload?: P
): Promise<T> {
  try {
    const response = await axios.post<T>(
      `http://localhost:${serverPort}/cpq/${endpoint}`,
      payload
    );
    return response.data;
  } catch (error) {
    console.error(`${endpoint} error`, error);
    throw error;
  }
}
