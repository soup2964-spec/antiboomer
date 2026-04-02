import { readFile } from "node:fs/promises";

export const runtime = "nodejs";

const IMAGE_PATH =
  "C:\\Users\\tinsl\\.cursor\\projects\\C-Users-tinsl-AppData-Local-Temp-7e123654-16a4-4414-8b6f-bca6740bb389\\assets\\c__Users_tinsl_AppData_Roaming_Cursor_User_workspaceStorage_1774725436853_images_Gemini_Generated_Image_jk7tftjk7tftjk7t-03cfca71-d6c3-45cd-b1ce-39d5c798b422.png";

export async function GET() {
  const data = await readFile(IMAGE_PATH);
  return new Response(data, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
    },
  });
}
