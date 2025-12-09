import axios from "axios";
import { AIRTABLE_API_BASE } from "../config/env.js";

export function airtableClient(accessToken) {
  const instance = axios.create({
    baseURL: AIRTABLE_API_BASE || "https://api.airtable.com/v0",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    }
  });

  return {
    // List bases (if needed; or use metadata endpoint)
    async listBases() {
      return instance.get("/meta/bases").then((r) => r.data);
    },

    async listTables(baseId) {
      return instance.get(`/meta/bases/${baseId}/tables`).then((r) => r.data);
    },

    async createRecord(baseId, tableId, fields) {
      return instance
        .post(`/${baseId}/${tableId}`, { fields })
        .then((r) => r.data);
    },

    async updateRecord(baseId, tableId, recordId, fields) {
      return instance
        .patch(`/${baseId}/${tableId}/${recordId}`, { fields })
        .then((r) => r.data);
    },

    async getRecord(baseId, tableId, recordId) {
      return instance.get(`/${baseId}/${tableId}/${recordId}`).then((r) => r.data);
    }
  };
}
