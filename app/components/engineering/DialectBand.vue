<script setup lang="ts">
import { maildeno } from "~/data/maildeno";

/** Display names for the dialect ids the renderer reports. */
const nice: Record<string, string> = {
  handlebars: "Handlebars",
  sendgrid: "SendGrid",
  iterable: "Iterable",
  mailchimp: "Mailchimp",
  klaviyo: "Klaviyo",
  liquid: "Liquid",
  braze: "Braze",
  hubspot: "HubSpot",
  sfmc: "Salesforce Marketing Cloud",
  activecampaign: "ActiveCampaign",
  marketo: "Marketo",
  campaign_monitor: "Campaign Monitor",
  pardot: "Pardot / MCAE",
  mso: "Outlook (MSO)",
};

const names = maildeno.espMatrix.map((r) => nice[r.id] ?? r.label);
</script>

<template>
  <MarqueeBand
    :heading="`One template. ${names.length} dialects.`"
    :items="names"
    label="Template dialects Maildeno compiles to"
  />
</template>
