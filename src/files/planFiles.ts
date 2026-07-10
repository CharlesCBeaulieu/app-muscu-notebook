import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { parsePlanFile, serializePlan, makePlanFilename, PortablePlan } from "@/domain/planTransfer";
import { TrainingPlan } from "@/domain/types";

export async function sharePlanFile(plan: TrainingPlan): Promise<void> {
  const directory = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
  if (!directory) {
    throw new Error("No writable directory available.");
  }

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing is not available on this device.");
  }

  const fileUri = `${directory}${makePlanFilename(plan.name)}`;
  await FileSystem.writeAsStringAsync(fileUri, serializePlan(plan), { encoding: FileSystem.EncodingType.UTF8 });
  await Sharing.shareAsync(fileUri, {
    dialogTitle: plan.name,
    mimeType: "application/json",
    UTI: "public.json",
  });
}

export async function pickPlanFile(): Promise<PortablePlan | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "text/json", "text/plain"],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled) {
    return null;
  }

  const fileUri = result.assets[0]?.uri;
  if (!fileUri) {
    throw new Error("No file selected.");
  }

  const contents = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.UTF8 });
  return parsePlanFile(contents);
}
