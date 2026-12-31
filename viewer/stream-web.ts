// The file parser gets web streams with require("stream/web"), which only Node has. In the browser, they come from here.
export const { ReadableStream, ReadableStreamDefaultController } = globalThis;
