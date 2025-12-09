// createWebhook.js
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const { AIRTABLE_PAT, AIRTABLE_WEBHOOK_BASE_ID, AIRTABLE_WEBHOOK_TABLE_ID, WEBHOOK_PUBLIC_URL } =
  process.env;

async function main() {
  if (!AIRTABLE_PAT || !AIRTABLE_WEBHOOK_BASE_ID || !WEBHOOK_PUBLIC_URL) {
    console.error("Missing env vars: AIRTABLE_PAT, AIRTABLE_WEBHOOK_BASE_ID, WEBHOOK_PUBLIC_URL");
    process.exit(1);
  }

  try {
    const resp = await axios.post(
      `https://api.airtable.com/v0/bases/${AIRTABLE_WEBHOOK_BASE_ID}/webhooks`,
      {
        notificationUrl: `${WEBHOOK_PUBLIC_URL}/webhooks/airtable`,
        specification: {
          options: {
            filters: {
              dataTypes: ["tableData"],
              changeTypes: ["update", "destroy", "create"]
            }
          }
        }
      },
      {
        headers: {
          Authorization: `Bearer ${AIRTABLE_PAT}`,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("Webhook created:", resp.data);
  } catch (err) {
    console.error("Error creating webhook:", err.response?.data || err.message);
  }
}

main();
