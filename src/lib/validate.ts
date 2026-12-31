import { z } from "zod";

export function formText(formData: FormData, key: string, max = 400) {
  return z.string().max(max).parse(String(formData.get(key) || "").trim());
}

export function formId(formData: FormData, key = "id") {
  return z.string().min(1).max(80).parse(String(formData.get(key) || ""));
}
