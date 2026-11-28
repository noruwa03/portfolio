<script setup lang="ts">
import { buildcanvas } from "~/data/buildcanvas";

const { components, packs } = buildcanvas.totals;
</script>

<template>
  <MarqueeBand
    reverse
    :heading="`${components} parts. ${packs} packs.`"
    :items="buildcanvas.componentLabels"
    label="Parts that ship in the BuildCanvas libraries"
  />
</template>
