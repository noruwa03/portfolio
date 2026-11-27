<script setup lang="ts">
import { maildeno } from "~/data/maildeno";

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
  <section aria-label="Template dialects Maildeno compiles to" class="border-y border-line bg-bg2/60 py-7">
    <div class="wrap flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-8">
      <p class="shrink-0 font-display text-lg italic leading-tight text-ink md:max-w-[11rem]">
        One template. {{ names.length }} dialects.
      </p>
      <div class="marquee w-full min-w-0 md:w-auto md:flex-1" role="presentation">
        <ul v-for="n in 2" :key="n" class="marquee-track m-0 list-none p-0" :aria-hidden="n === 2 ? 'true' : undefined">
          <li v-for="name in names" :key="name" class="flex items-center gap-11 whitespace-nowrap">
            <span class="font-display text-[1.45rem] font-medium tracking-tight text-ink2">{{ name }}</span>
            <span class="bead bead-brass" aria-hidden="true"></span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
