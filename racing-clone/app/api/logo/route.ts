import { readFile } from "node:fs/promises";

export const runtime = "nodejs";

const LOGO_PATH =
  "C:\\Users\\tinsl\\.cursor\\projects\\C-Users-tinsl-AppData-Local-Temp-7e123654-16a4-4414-8b6f-bca6740bb389\\assets\\c__Users_tinsl_AppData_Roaming_Cursor_User_workspaceStorage_1774725436853_images_Untitled_design__8_-removebg-preview-90f8d3ab-2c6b-42d7-a30e-33a7a567e538.png";

export async function GET() {
  const data = await readFile(LOGO_PATH);
  return new Response(data, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
    },
  });
}
