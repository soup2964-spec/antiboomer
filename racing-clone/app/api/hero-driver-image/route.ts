import { readFile } from "node:fs/promises";

export const runtime = "nodejs";

const IMAGE_PATH =
  "C:\\Users\\tinsl\\.cursor\\projects\\C-Users-tinsl-AppData-Local-Temp-b2d619f2-b437-408a-80b7-f0326ccab7a3\\assets\\c__Users_tinsl_AppData_Roaming_Cursor_User_workspaceStorage_1775097249577_images_Gemini_Generated_Image_ux7dfuux7dfuux7d-b21bd91b-0106-440e-a033-7b7cf90a96be.png";

export async function GET() {
  const data = await readFile(IMAGE_PATH);
  return new Response(data, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
    },
  });
}
