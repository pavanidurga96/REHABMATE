import { PatientConnection } from "../models/PatientConnection.js";

export async function hasAcceptedConnection(physiotherapistId, patientId) {
  const connection = await PatientConnection.findOne({
    physiotherapistId,
    patientId,
    status: "accepted",
  }).select("_id");
  return Boolean(connection);
}
